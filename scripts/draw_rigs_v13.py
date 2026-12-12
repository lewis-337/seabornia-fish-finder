"""Original, schematic rig illustrations. No publisher artwork is reproduced."""
from pathlib import Path
from html import escape
OUT=Path(__file__).resolve().parents[1]/'images/rigs-v13';OUT.mkdir(parents=True,exist_ok=True)
TITLES={'tairaba':'遊動式タイラバ','tenbin':'片天ビン・吹き流し','komase':'コマセ・吹き流し','sabiki':'下カゴ式サビキ','kawahagi':'カワハギの胴突き','bottom':'底物の胴突き','jig':'ジギング','lure':'キャスティング','livebait':'胴突き・1本針','jighead':'ジグヘッド・ワーム','egi':'エギング','metal':'イカメタル','squidbranch':'プラヅノ・ブランコ','float':'遊動ウキ','review':'魚と釣法の確認順','texas':'テキサスリグ','octopus':'タコテンヤ'}
for kind,title in TITLES.items():
 a=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 540" role="img" aria-labelledby="title desc"><title id="title">{title}の模式図</title><desc id="desc">接続順を示す図。長さ・太さは縮尺どおりではありません。詳しい組み方は本文参照。</desc><rect width="360" height="540" rx="14" fill="#fcfdf9"/><path d="M0 70H360" stroke="#d7e4dc"/><text x="24" y="32" font-family="sans-serif" font-size="11" letter-spacing="2" fill="#57756c">SFF / RIG GUIDE</text><text x="24" y="57" font-family="sans-serif" font-size="19" font-weight="700" fill="#163f45">{title}</text>']
 def line(x,y,X,Y,color='#427c92',dash=False):a.append(f'<path d="M{x} {y}L{X} {Y}" fill="none" stroke="{color}" stroke-width="2.4"'+(' stroke-dasharray="5 4"'if dash else '')+'/>')
 def text(x,y,s,size=14,color='#284f56'):
  rows=s.split('|');a.append(f'<text x="{x}" y="{y}" font-family="sans-serif" font-size="{size}" fill="{color}">'+''.join(f'<tspan x="{x}" dy="{0 if i==0 else 21}">{escape(t)}</tspan>'for i,t in enumerate(rows))+'</text>')
 def label(y,n,name,detail=''):
  a.append(f'<circle cx="169" cy="{y-5}" r="10" fill="#e4eee6"/>');text(165,y-1,str(n),11);text(186,y,name,14);text(186,y+23,detail,11,'#536d70')if detail else None
 def hook(x,y):a.append(f'<path d="M{x} {y}v14c0 16 19 16 19 2v-6l-6 7" fill="none" stroke="#304a50" stroke-width="2.3" stroke-linecap="round"/>')
 def weight(x,y):a.append(f'<path d="M{x} {y}l-12 20 6 23h12l6-23z" fill="#a9b9bf" stroke="#58727b" stroke-width="1.5"/>')
 def ring(x,y):a.append(f'<circle cx="{x}" cy="{y}" r="5" fill="white" stroke="#557078" stroke-width="2"/>')
 def basket(x,y):
  a.append(f'<rect x="{x-13}" y="{y}" width="26" height="42" rx="7" fill="#cfb46a" stroke="#826934"/>');
  for z in [8,17,26]:line(x-10,y+z,x+10,y+z,'#8b733d')
 if kind=='review':
  for i,(head,tail)in enumerate([('魚種・呼称を確かめる','総称・地方名は一種とは限らない'),('現地の釣法記事を確認','対象魚・船／岸・仕掛けを照合'),('適合する道具を選ぶ','号数・重量を別魚種から流用しない')]):
   y=110+i*122;a.append(f'<rect x="25" y="{y}" width="310" height="85" rx="12" fill="#edf4ed" stroke="#cadcd0"/>');text(42,y+30,str(i+1)+'  '+head,16);text(42,y+57,tail,12)
   if i<2:text(171,y+110,'↓',22)
 else:
  line(87,100,87,180);label(122,1,'道糸','竿・リール側')
  
  if kind!='float':ring(87,184);label(188,2,'結び・接続部','適合する接続を確認')
  if kind in ['tenbin','komase']:
   line(87,190,87,276);line(87,276,87,387);line(87,276,126,264,'#6e8383');a.append('<path d="M126 264Q143 286 130 310" fill="none" stroke="#6e8383" stroke-width="3"/>');line(130,310,142,346);hook(142,346)
   basket(87,387)if kind=='komase'else weight(87,387)
   label(252,3,'天ビン','腕先 → ハリス・針');label(330,4,'吹き流し仕掛け','エサを付ける');label(414,5,'ビシ・カゴ'if kind=='komase'else'オモリ','天ビンの下へ')
  elif kind in ['bottom','kawahagi','livebait','sabiki','squidbranch','metal']:
   line(87,190,87,433)
   ys=[288]if kind in ['livebait','metal']else[270,345]
   for y in ys:
    line(87,y,120,y+8);line(120,y+8,120,y+28)
    if kind in ['metal','squidbranch']:
     a.append(f'<ellipse cx="120" cy="{y+43}" rx="7" ry="16" fill="#da917b"/>');text(111,y+66,'⋔',20)
    else:hook(120,y+28)
   if kind=='sabiki':basket(87,432)
   elif kind=='metal':a.append('<path d="M87 432l-9 17 9 29 9-29z" fill="#5e9ba5"/>');text(76,489,'⋔',20)
   else:weight(87,432)
   label(261,3,'枝スッテ'if kind in ['metal','squidbranch']else'枝針・ハリス','図は接続関係のみ')
   label(376,4,'幹糸','枝の絡みを点検')
   label(456,5,'下カゴオモリ'if kind=='sabiki'else'メタルスッテ'if kind=='metal'else'オモリ','一番下に接続')
  elif kind=='texas':
   line(87,190,87,419);a.append('<ellipse cx="87" cy="275" rx="4" ry="7" fill="#4d615d"/><path d="M87 310l-10 24q10 8 20 0z" fill="#9caaa9" stroke="#60767b"/><circle cx="87" cy="353" r="4" fill="#c48d61"/><path d="M87 411h18v10h-9q-16 20 0 32t25-5v-23" fill="none" stroke="#304a50" stroke-width="2.5"/><path d="M91 413q13 17 4 32q-8 13 13 21q28 8 24-27" fill="none" stroke="#b98d65" stroke-width="10"/>');label(279,3,'ストッパー','必要に応じ使用');label(328,4,'シンカー・ビーズ','細い側を道糸へ');label(425,5,'フック・ワーム','針先を軽く隠す')
  elif kind=='octopus':
   line(87,190,87,355);ring(87,360);a.append('<path d="M48 390h80l-10 18H56z" fill="#acb7b8" stroke="#59757b"/><path d="M65 389q-2-27 22-28q24 1 22 28z" fill="#cf9367" stroke="#946f50"/><path d="M61 395l-12 40q-10 17-16 0l-2-12m82-28 12 40q10 17 16 0l2-12" fill="none" stroke="#304a50" stroke-width="3"/>');label(283,3,'専用の道糸','テンヤの接続部へ');label(370,4,'固定したエサ','カニ等・製品指定で');label(441,5,'テンヤ','オモリと大きな針')
  elif kind=='float':
   line(87,190,87,438);a.append('<path d="M81 216h12" stroke="#c18138" stroke-width="5"/><circle cx="87" cy="236" r="4" fill="#ddb95a"/><ellipse cx="87" cy="282" rx="12" ry="26" fill="#d98954"/><circle cx="87" cy="356" r="4" fill="#81959a"/>');hook(87,438);label(224,3,'ウキ止め・玉','タナを調整');label(290,4,'遊動ウキ','浮力と重さを合わせる');label(415,5,'ハリス・針','ガン玉は適宜調整')
  elif kind=='tairaba':
   line(87,190,87,424);a.append('<circle cx="87" cy="347" r="21" fill="#cd9e5a" stroke="#927039"/><path d="M87 327v40" stroke="#fcfdf9" stroke-width="5"/><path d="M87 327v40" stroke="#427c92" stroke-width="2.4"/><path d="M87 417q-25 20-12 58m12-58q26 18 8 59m-8-59q-5 25 8 39" fill="none" stroke="#d58056" stroke-width="3"/>');hook(59,430);hook(106,435);label(282,3,'リーダー','ヘッドの穴を通す');label(353,4,'遊動ヘッド','糸の上を動く');label(442,5,'フックユニット','ネクタイ・針')
  elif kind=='jig':
   line(87,190,87,314);ring(87,320);a.append('<path d="M87 328l-11 51 11 57 11-57z" fill="#6fa4b6" stroke="#476f80"/>');line(82,320,58,338,'#a58656');hook(58,338);label(277,3,'ショックリーダー','強度をそろえる');label(337,4,'接続リング・針','アシストフック');label(414,5,'メタルジグ','接続は製品指定で')
  elif kind=='jighead':
   line(87,190,87,354);a.append('<circle cx="87" cy="365" r="13" fill="#8fa1a6"/><path d="M87 366q54-7 47 25q-4 14-19 6" fill="none" stroke="#304a50" stroke-width="2.4"/><path d="M98 363q33-5 44 10t-6 27q-15 12-10 28l-14-10q-1-12 9-22t-3-15z" fill="#cf9566"/>');label(282,3,'ショックリーダー','直結／適合スナップ');label(365,4,'ジグヘッド','オモリと針が一体');label(433,5,'ワーム','まっすぐセット')
  else:
   line(87,190,87,335);a.append('<path d="M83 335q15 5 3 19l-4-7" fill="none" stroke="#54717c" stroke-width="2"/>');a.append('<path d="M87 357q-18 20-10 54l10 22 10-22q8-34-10-54z" fill="#d89a67" stroke="#a57957"/>')
   if kind=='egi':text(75,449,'⋔',23)
   else:hook(87,422)
   label(280,3,'ショックリーダー','結び目を点検');label(347,4,'接続金具','製品指定の金具');label(414,5,'エギ'if kind=='egi'else'ルアー','重量と竿の適合を確認')
 text(24,523,'模式図 / 非縮尺・本文の条件を確認',11,'#59716b');a.append('</svg>');(OUT/(kind+'.svg')).write_text(''.join(a)+'\n')
print('Original rig illustrations:',len(TITLES))
