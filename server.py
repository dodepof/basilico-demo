"""Локальный сервер ресторана. Python 3.10+."""
from contextlib import closing
from datetime import datetime, timedelta, date
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
import os, tempfile, json, mimetypes, secrets, sqlite3, re, sys

ROOT = Path(__file__).resolve().parent
CAPACITY={'Основной зал':40,'Веранда':12,'VIP-зал':8}
runtime = tempfile.TemporaryDirectory(prefix='basilico-demo-')
DB = Path(runtime.name) / 'demo.sqlite3'
MENU = [('caprese', 'Капрезе', 'Салаты и закуски', 'Томаты, моцарелла, базилик, оливковое масло', 650, '220 г'), ('burrata', 'Буррата с томатами', 'Салаты и закуски', 'Буррата, томаты черри, песто, руккола', 850, '250 г'), ('bruschetta', 'Брускетта с томатами', 'Салаты и закуски', 'Чиабатта, томаты, чеснок, базилик', 390, '2 шт.'), ('caesar', 'Цезарь с курицей', 'Салаты и закуски', 'Романо, курица гриль, пармезан, крутоны', 690, '280 г'), ('carbonara', 'Спагетти карбонара', 'Паста', 'Гуанчале, желток, пекорино романо, перец', 790, '320 г'), ('tagliatelle', 'Тальятелле болоньезе', 'Паста', 'Домашняя паста, рагу из говядины, пармезан', 820, '350 г'), ('lasagna', 'Лазанья', 'Паста', 'Соус бешамель, рагу болоньезе, моцарелла', 760, '330 г'), ('gnocchi', 'Ньокки с песто', 'Паста', 'Картофельные ньокки, песто, кедровые орехи', 720, '300 г'), ('margherita', 'Пицца Маргарита', 'Пицца', 'Томаты San Marzano, моцарелла, базилик', 690, '450 г'), ('diavola', 'Пицца Диавола', 'Пицца', 'Острая салями, моцарелла, перец чили', 790, '480 г'), ('oven2', 'Пицца Капричоза', 'Пицца', 'Ветчина, шампиньоны, артишоки, оливки', 840, '500 г'), ('risotto', 'Ризотто с белыми грибами', 'Ризотто', 'Рис карнароли, белые грибы и пармезан.', 890, '300 г'), ('tiramisu', 'Тирамису', 'Десерты', 'Савоярди, маскарпоне, эспрессо и какао.', 490, '150 г')]
PRICES = {x[0]: x[4] for x in MENU}
TOPICS = ['Вопрос о доставке','Бронирование','Банкеты','Предложение','Жалоба']
def require(ok, message):
    if not ok: raise ValueError(message)
def field(data, key, limit=150):
    value = data.get(key)
    require(isinstance(value,str) and 0 < len(value.strip()) <= limit,'Проверьте поля формы.')
    return value.strip()

class Site(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass

    def reply(self, status, body, mime='application/json; charset=utf-8'):
        if not isinstance(body,bytes): body=json.dumps(body,ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header('Content-Type',mime)
        self.send_header('Content-Length',str(len(body)))
        self.send_header('Cache-Control','no-store')
        self.end_headers()
        self.wfile.write(body)
    def do_GET(self):
        path=urlsplit(self.path).path
        if path=='/credits':
            return self.reply(200,(ROOT/'docs/Источники.md').read_bytes(),'text/plain; charset=utf-8')
        if path=='/api/slots':
            q={k:v[0] for k,v in parse_qs(urlsplit(self.path).query).items()}
            try:
                day=date.fromisoformat(q['date'])
                guests=int(q['guests'])
                cap=CAPACITY[q['hall']]
                if not (1<=guests<=12 and date.today()<=day<=date.today()+timedelta(days=30)):return self.reply(200,[])
            except (ValueError,KeyError):return self.reply(200,[])
            with closing(sqlite3.connect(DB)) as con:
                rows=con.execute("select payload from records where kind='booking' and status='Подтверждена' and token!=?",(q.get('edit',''),))
                booked=[(datetime.fromisoformat(d['slot']),d['guests']) for (value,) in rows if (d:=json.loads(value))['hall']==q['hall']]
            available=[]
            for hour in range(12,23):
                for minute in (0,30):
                    slot=datetime.combine(day,datetime.min.time()).replace(hour=hour,minute=minute)
                    seats=sum(n for past,n in booked if abs((past-slot).total_seconds())<7200)
                    if slot>datetime.now() and seats+guests<=cap: available.append(slot.strftime('%H:%M'))
            return self.reply(200,available)
        if path=='/api/reviews':
            with closing(sqlite3.connect(DB)) as con:
                rows=[json.loads(r[0]) for r in con.execute("select payload from records where kind='review' and status='Опубликован' order by rowid desc")]
            return self.reply(200,[{k:d.get(k) for k in ('name','rating','message','created')} for d in rows])
        if path=='/api/menu':
            with closing(sqlite3.connect(DB)) as con:
                changed={k:(price,active) for k,price,active in con.execute('select id,price,active from menu_settings')}
                return self.reply(200,[(*d[:4],changed.get(d[0],(d[4],1))[0],d[5],changed.get(d[0],(d[4],1))[1]) for d in MENU])
        if path.startswith('/api/record/'):
            with closing(sqlite3.connect(DB)) as con:
                row=con.execute('select kind,payload,status from records where token=?',(path.split('/')[-1],)).fetchone()
            return self.reply(200,dict(kind=row[0],data=json.loads(row[1]),status=row[2])) if row else self.reply(404,{'error':'Запись не найдена'})
        file=ROOT/('index.html' if path=='/' else path.lstrip('/'))
        public=file in [ROOT/n for n in ('index.html','js/app.min.js','js/calendar.min.js','js/pages.min.js','css/style.min.css')] or (file.resolve().parent==ROOT/'assets' and file.suffix in ('.jpg','.png','.ttf','.svg'))
        if public and file.is_file(): return self.reply(200,file.read_bytes(),mimetypes.guess_type(file.name)[0] or 'application/octet-stream')
        self.reply(404,(ROOT/'index.html').read_bytes(),'text/html; charset=utf-8')
    def do_POST(self):
        try:
            require(self.headers.get('Content-Type')=='application/json','Требуется JSON.')
            size=int(self.headers.get('Content-Length','0'))
            require(0<size<=12000,'Неверный размер запроса.')
            data=json.loads(self.rfile.read(size))
            require(isinstance(data,dict),'Неверная форма.')
            kind=self.path.removeprefix('/api/')
            if kind != 'cancel':
                samples = {'name':'Гость Демо','phone':'00000000000','replyTo':'demo@example.invalid',
                           'address':'Учебная улица, 10','comment':'Учебный пример','message':'Учебный пример'}
                for key, sample in samples.items():
                    if key in data: require(data[key] == sample, 'Допустимы только тестовые данные.')
                if 'topic' in data: require(data['topic'] in TOPICS, 'Выберите тему из списка.')
                if data.get('requested'):
                    require(isinstance(data['requested'],str) and re.fullmatch(r'\d{4}-\d{2}-\d{2}T\d{2}:\d{2}',data['requested']), 'Проверьте время.')
            with closing(sqlite3.connect(DB)) as con, con:
                con.execute('BEGIN IMMEDIATE')
                if kind=='cancel':
                    token=field(data,'token')
                    cursor=con.execute("update records set status='Отменена' where token=? and kind='booking' and status='Подтверждена'",(token,))
                    require(cursor.rowcount==1,'Активная бронь не найдена.')
                    return self.reply_after_commit(con,{'token':token})
                require(kind in ('booking','order','review','feedback','banquet'),'Неизвестная форма.')
                item={'name':field(data,'name',80)}
                require(data.get('agree')=='on','Подтвердите согласие.')
                if kind=='feedback' and data.get('replyTo'):
                    reply=field(data,'replyTo',150)
                    require(re.fullmatch(r'[^@\s]+@[^@\s]+\.[^@\s]+',reply) or (re.fullmatch(r'[+\d ()-]+',reply) and 10<=len(re.sub(r'\D','',reply))<=15),'Укажите телефон или e-mail.')
                    item['replyTo']=reply
                    item['topic']=field(data,'topic',80)
                elif kind!='review':
                    phone=field(data,'phone',25)
                    require(re.fullmatch(r'[+\d ()-]+',phone) and 10<=len(re.sub(r'\D','',phone))<=15,'Проверьте номер телефона.')
                    item['phone']=phone
                status='Принята'
                if kind=='booking':
                    edit=data.get('edit')
                    if edit:
                        active_booking=con.execute("select token from records where token=? and kind='booking' and status='Подтверждена'",(edit,)).fetchone()
                        require(active_booking,'Активная бронь не найдена.')
                    slot=datetime.fromisoformat(date.fromisoformat(field(data,'date')).isoformat()+'T'+field(data,'time'))
                    require(datetime.now()<slot and slot.date()<=date.today()+timedelta(days=30) and 12<=slot.hour<=22 and slot.minute in (0,30),'Выберите доступную дату и время.')
                    hall=field(data,'hall')
                    require(hall in ('Основной зал','Веранда','VIP-зал'),'Выберите зал.')
                    guests=int(data.get('guests',0))
                    require(1<=guests<=12,'Количество гостей от 1 до 12.')
                    active=con.execute("select payload from records where kind='booking' and status='Подтверждена' and token!=?",(edit or "",))
                    seats=sum(b['guests'] for (raw,) in active if (b:=json.loads(raw))['hall']==hall and abs((datetime.fromisoformat(b['slot'])-slot).total_seconds())<7200)
                    require(seats+guests<=CAPACITY[hall],'В зале мало мест. Выберите другой зал или время.')
                    require(len(str(data.get("comment","")))<=500,"Комментарий слишком длинный.")
                    item.update(slot=slot.isoformat(),hall=hall,guests=guests,comment=str(data.get("comment","")),child=data.get("child")=="on")
                    status='Подтверждена'
                elif kind=='order':
                    lines=data.get('items')
                    require(isinstance(lines,dict) and 0<len(lines)<=len(MENU)+1,'Добавьте блюда.')
                    require(all((k in PRICES or k=="carbonara-large") and type(n)==int and 1<=n<=30 for k,n in lines.items()),'Проверьте количество блюд.')
                    prices=PRICES.copy()
                    for key,price,active in con.execute('select id,price,active from menu_settings'):
                        if key in lines or (key=="carbonara" and "carbonara-large" in lines):require(active,'Блюдо сейчас недоступно. Удалите его из корзины.')
                        prices[key]=price
                    prices["carbonara-large"]=prices["carbonara"]+250
                    subtotal=sum(prices[k]*n for k,n in lines.items())
                    mode=field(data,'mode')
                    require(mode in ('Доставка','Самовывоз'),'Выберите способ получения.')
                    if mode=='Доставка':
                        zone=field(data,'zone')
                        require(zone in ('1','2','3'),'Выберите предварительную зону доставки.')
                        minimum=2000 if zone=='3' else 1500
                        require(subtotal>=minimum,f'Доставка в зоне {zone} от {minimum} ₽.')
                        item['zone']=zone
                        item['fee']=450 if zone=='3' else (0 if subtotal>=3000 else {'1':200,'2':300}[zone])
                        item['address']=field(data,'address',250)
                    total=subtotal*9//10 if mode=='Самовывоз' else subtotal+item['fee']
                    promo=str(data.get('promo','')).strip().upper()
                    require(promo in ('','ОСЕНЬ10'),'Промокод не найден.')
                    if promo and mode=='Доставка':total-=subtotal//10
                    requested=data.get('requested','')
                    if requested:
                        dt=datetime.fromisoformat(requested)
                        require(datetime.now()<dt<datetime.now()+timedelta(days=8),'Выберите время получения в ближайшие 7 дней.')
                    item['prices']={k:prices[k] for k in lines}
                    item.update(requested=requested or 'Как можно скорее',promo=promo,items=lines,total=total,mode=mode,payment='При получении')
                    status='Принят'
                else:
                    item['message']=field(data,'message',1000)
                    if kind=='banquet':
                        event_date=date.fromisoformat(field(data,'eventDate'))
                        guests=int(data.get('partySize',0))
                        event_type=field(data,'eventType')
                        require(event_date>=date.today() and 1<=guests<=80,'Проверьте параметры банкета.')
                        require(event_type in ('День рождения','Свадьба','Корпоратив','Деловой ужин'),'Выберите формат.')
                        item.update(eventDate=event_date.isoformat(),partySize=guests,eventType=event_type)
                    if kind=='review':
                        item['created']=datetime.now().isoformat(timespec='seconds')
                        item['rating']=int(data.get('rating',0))
                        require(1<=item['rating']<=5,'Выберите оценку.')
                        status='На модерации'
                if kind=='booking' and data.get('edit'):
                    con.execute('update records set payload=? where token=?',(json.dumps(item,ensure_ascii=False),data['edit']))
                    return self.reply_after_commit(con,{'token':data['edit']})
                token=secrets.token_urlsafe(18)
                con.execute('insert into records values (?,?,?,?)',(token,kind,json.dumps(item,ensure_ascii=False),status))
                self.reply_after_commit(con,{'token':token})
        except (ValueError,TypeError):
            self.reply(400,{'error':'Проверьте тестовые значения, сумму заказа и выбранное время.'})
    def reply_after_commit(self,con,data):
        con.commit()
        self.reply(200,data)

if __name__=='__main__':
    with closing(sqlite3.connect(DB)) as con:
        con.execute('create table if not exists menu_settings(id text primary key,price integer,active integer)')
        con.execute('create table if not exists records(token text primary key,kind text,payload text,status text)')
    port=int(os.environ.get('PORT','8766'))
    host=os.environ.get('BIND','127.0.0.1')
    print(f'Базилико — http://{host}:{port}',flush=True)
    ThreadingHTTPServer((host,port),Site).serve_forever()

