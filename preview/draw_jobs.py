from PIL import Image, ImageDraw, ImageFont
import math, os
OUT=os.path.expanduser("~/workspace/clawhunt/16310/preview/7职业精细预览.png")
F="/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
def font(s):
    try: return ImageFont.truetype(F,s)
    except: return ImageFont.load_default()
SKIN=(255,214,178); SKIN2=(240,180,140); INK=(35,28,48)
def ell(d,b,c,o=INK,w=5): d.ellipse(b,fill=c,outline=o,width=w)
def rr(d,b,r,c,o=INK,w=5): d.rounded_rectangle(b,r,fill=c,outline=o,width=w)
def poly(d,p,c,o=INK,w=5): d.polygon(p,fill=c); d.line(p+[p[0]],fill=o,width=w,joint="curve")
def line(d,p,c,w=16): d.line(p,fill=INK,width=w+8,joint="curve"); d.line(p,fill=c,width=w,joint="curve")
def face(d,cx,cy,s=1,eyes="open",mouth="smile",blush=True):
    for dx in(-34,34):
        if eyes=="closed": d.arc([cx+dx*s-16*s,cy-14*s,cx+dx*s+16*s,cy+14*s],15,165,fill=INK,width=max(3,int(6*s)))
        elif eyes=="tired":
            ell(d,[cx+dx*s-13*s,cy-12*s,cx+dx*s+13*s,cy+14*s],(255,255,255),INK,3)
            ell(d,[cx+dx*s-6*s,cy-4*s,cx+dx*s+6*s,cy+10*s],INK,INK,1)
            d.arc([cx+dx*s-18*s,cy+2*s,cx+dx*s+18*s,cy+28*s],20,160,fill=(150,130,190),width=max(3,int(5*s)))
        else:
            ell(d,[cx+dx*s-14*s,cy-18*s,cx+dx*s+14*s,cy+18*s],(255,255,255),INK,3)
            ell(d,[cx+dx*s-8*s,cy-10*s,cx+dx*s+8*s,cy+14*s],(70,45,35),INK,1)
            ell(d,[cx+dx*s-3*s,cy-8*s,cx+dx*s+4*s,cy-1*s],(255,255,255),(255,255,255),1)
    if blush:
        for dx in(-58,58): ell(d,[cx+dx*s-16*s,cy+16*s,cx+dx*s+16*s,cy+30*s],(255,150,150),(255,150,150),1)
    if mouth=="grin": d.pieslice([cx-20*s,cy+14*s,cx+20*s,cy+48*s],0,180,fill=(140,60,60),outline=INK,width=3); d.rectangle([cx-16*s,cy+20*s,cx+16*s,cy+28*s],fill=(255,255,255))
    elif mouth=="o": ell(d,[cx-10*s,cy+22*s,cx+10*s,cy+42*s],(140,60,60),INK,3)
    elif mouth=="flat": d.line([cx-16*s,cy+32*s,cx+16*s,cy+32*s],fill=INK,width=max(3,int(5*s)))
    else: d.arc([cx-18*s,cy+10*s,cx+18*s,cy+42*s],15,165,fill=INK,width=max(3,int(5*s)))
def shadow(d,cx,cy,w=220): d.ellipse([cx-w//2,cy-18,cx+w//2,cy+18],fill=(0,0,0,90))
def canvas():
    im=Image.new("RGBA",(440,440),(0,0,0,0)); return im,ImageDraw.Draw(im)
def finish(im):
    small=im.resize((110,110),Image.LANCZOS); return small.resize((440,440),Image.NEAREST)

def j1(): # 夜宵猎手 crouch skewer
    im,d=canvas(); shadow(d,220,398,260)
    line(d,[(185,330),(130,375),(105,390)],(70,80,120),30); line(d,[(255,330),(315,365),(350,385)],(70,80,120),30)
    ell(d,[75,378,140,405],(240,240,240)); ell(d,[320,372,385,400],(240,240,240))
    rr(d,[150,215,295,355],45,(245,120,60)) # jacket
    poly(d,[(175,235),(270,235),(285,350),(160,350)],(255,248,230)) # apron
    d.line([(185,300),(260,300)],fill=(220,180,150),width=6)
    line(d,[(165,250),(105,300),(85,345)],(245,120,60),28); ell(d,[62,330,105,375],SKIN)
    line(d,[(280,245),(350,185),(385,120)],(245,120,60),28); ell(d,[365,100,405,145],SKIN)
    d.line([(385,125),(420,35)],fill=(180,180,190),width=7)
    for i,(x,y,c) in enumerate([(408,78,(200,90,60)),(398,52,(90,180,90)),(415,30,(240,180,80))]): rr(d,[x-18,y-14,x+18,y+14],8,c)
    for x in(395,415):
        pts=[(x+12*math.sin(t/18),95-t) for t in range(0,55,6)]; d.line(pts,fill=(200,220,255),width=5)
    ell(d,[145,65,300,225],SKIN) # head
    d.pieslice([140,45,305,190],180,360,fill=(60,45,40),outline=INK,width=5) # hair
    poly(d,[(150,95),(300,80),(330,55),(185,45),(140,70)],(220,50,60)) # cap backwards brim left? 
    poly(d,[(150,80),(95,95),(150,115)],(180,35,45))
    face(d,222,150,1,"open","grin")
    rr(d,[285,320,365,375],12,(60,60,75)); 
    for x in range(295,360,14): d.line([(x,330),(x,365)],fill=(255,140,50),width=5)
    return finish(im)
def j2(): # 摸鱼 recline fishing
    im,d=canvas(); shadow(d,220,398,300)
    line(d,[(210,330),(300,360),(375,345)],(90,110,160),30); line(d,[(205,345),(285,385),(360,390)],(70,90,140),30)
    ell(d,[350,325,410,355],(255,255,255)); ell(d,[335,375,400,405],(255,255,255))
    poly(d,[(130,230),(245,215),(275,350),(145,365)],(80,180,200)) # hoodie lean
    rr(d,[175,300,245,350],15,(60,150,175))
    line(d,[(240,250),(330,215),(385,235)],(80,180,200),26); ell(d,[370,218,408,255],SKIN)
    d.line([(385,235),(430,90)],fill=(140,95,60),width=8); d.line([(430,90),(405,215)],fill=(230,240,255),width=3)
    poly(d,[(405,215),(365,245),(405,270),(440,240)],(120,200,240)); ell(d,[418,232,432,246],INK,INK,1); poly(d,[(368,242),(340,225),(345,262)],(80,170,220))
    line(d,[(150,260),(95,320),(80,365)],(80,180,200),26); ell(d,[58,350,98,390],SKIN)
    ell(d,[95,70,255,230],SKIN)
    d.pieslice([90,50,260,195],180,360,fill=(45,55,80),outline=INK,width=5)
    for x in(95,245): rr(d,[x-18,125,x+22,195],18,(40,45,70)); ell(d,[x-8,140,x+14,180],(255,190,60))
    d.arc([95,45,255,175],180,360,fill=(40,45,70),width=16)
    face(d,175,152,1,"closed","smile")
    for x,y in[(70,300),(55,335),(330,300)]: d.arc([x,y,x+45,y+25],200,340,fill=(140,220,255),width=6)
    return finish(im)
def j3(): # 熬夜 hunched coffee
    im,d=canvas(); shadow(d,220,398,240)
    line(d,[(190,335),(165,390)],(110,100,160),30); line(d,[(255,335),(285,390)],(110,100,160),30)
    ell(d,[130,380,195,408],(255,200,210)); ell(d,[255,380,320,408],(255,200,210))
    poly(d,[(145,220),(300,205),(320,355),(155,360)],(130,120,190)) # hunched body
    for x in range(170,310,35): d.line([(x,230),(x-5,350)],fill=(105,95,165),width=8)
    line(d,[(165,255),(205,315),(225,335)],(130,120,190),26); line(d,[(290,250),(265,315),(245,335)],(130,120,190),26)
    rr(d,[200,300,275,375],14,(255,250,245)); rr(d,[200,300,275,325],10,(120,75,45))
    d.arc([265,315,305,360],270,90,fill=INK,width=7)
    d.text((222,332),"☕",font=font(30),fill=(160,90,50))
    for x in(225,250):
        pts=[(x+10*math.sin(t/15),295-t) for t in range(0,50,6)]; d.line(pts,fill=(220,230,255),width=5)
    ell(d,[140,75,305,235],(255,225,195))
    # messy hair spikes
    for i in range(9):
        x=145+i*19; poly(d,[(x,105),(x+12,35+ (i%3)*14),(x+30,105)],(85,65,110))
    d.pieslice([138,60,308,190],180,360,fill=(85,65,110),outline=INK,width=5)
    face(d,222,158,1,"tired","flat")
    d.text((330,80),"Z",font=font(44),fill=(180,200,255)); d.text((365,45),"z",font=font(32),fill=(180,200,255))
    ell(d,[320,150,375,205],(255,235,170)); d.text((335,162),"3am",font=font(22),fill=INK)
    return finish(im)
def j4(): # 干饭 horse stance bowl
    im,d=canvas(); shadow(d,220,400,300)
    line(d,[(195,320),(130,365),(105,395)],(200,70,60),34); line(d,[(250,320),(320,360),(350,395)],(200,70,60),34)
    ell(d,[70,382,140,410],(60,60,70)); ell(d,[320,382,390,410],(60,60,70))
    rr(d,[145,210,300,350],40,(255,170,50))
    poly(d,[(170,225),(275,225),(290,345),(155,345)],(255,245,220))
    line(d,[(160,250),(95,285),(75,330)],(255,170,50),28); ell(d,[52,315,95,358],SKIN)
    line(d,[(285,245),(350,215),(390,180)],(255,170,50),28); ell(d,[375,162,415,202],SKIN)
    d.line([(395,180),(430,120)],fill=(160,110,60),width=7); d.line([(405,190),(438,140)],fill=(160,110,60),width=7)
    ell(d,[145,60,300,220],SKIN)
    d.pieslice([140,42,305,185],180,360,fill=(55,40,35),outline=INK,width=5)
    rr(d,[138,82,308,118],12,(220,50,60)); ell(d,[205,78,242,122],(255,255,255)); d.text((212,84),"饭",font=font(28),fill=(220,50,60))
    poly(d,[(300,95),(355,75),(345,125),(305,120)],(220,50,60))
    face(d,222,150,1,"open","grin")
    # big bowl front
    d.pieslice([105,285,340,430],0,180,fill=(70,130,200),outline=INK,width=6)
    ell(d,[105,270,340,325],(255,255,255))
    for x in range(135,320,28): ell(d,[x,262,x+42,300],(255,255,255),(230,230,230),2)
    rr(d,[190,375,255,400],8,(50,95,160))
    return finish(im)
def j5(): # 歪卡 fan cards cape
    im,d=canvas(); shadow(d,220,398,260)
    poly(d,[(150,215),(105,390),(200,365),(185,240)],(90,50,130)); poly(d,[(290,215),(345,390),(250,365),(265,240)],(110,60,150))
    line(d,[(200,335),(175,392)],(55,55,80),28); line(d,[(250,335),(290,388)],(55,55,80),28)
    ell(d,[140,380,205,408],(40,35,55)); ell(d,[262,378,330,405],(40,35,55))
    poly(d,[(155,215),(295,215),(275,355),(175,355)],(45,45,70))
    poly(d,[(200,220),(225,300),(250,220)],(255,248,235)); poly(d,[(218,235),(232,235),(238,300),(225,325),(212,300)],(220,60,80))
    line(d,[(165,250),(100,300),(80,350)],(45,45,70),26); ell(d,[58,335,98,375],SKIN)
    line(d,[(285,245),(345,180),(365,120)],(45,45,70),26); ell(d,[348,102,388,142],SKIN)
    for ang,c in[(-35,(255,210,80)),(0,(255,120,160)),(35,(120,220,255))]:
        cx,cy=368+ang,62; rr(d,[cx-24,cy-38,cx+24,cy+38],8,c); d.text((cx-10,cy-16),"★",font=font(28),fill=(255,255,255))
    ell(d,[145,70,300,230],SKIN)
    d.pieslice([140,55,305,195],180,360,fill=(70,50,45),outline=INK,width=5)
    # tilted top hat
    poly(d,[(175,78),(285,55),(300,5),(190,25)],(45,40,65)); ell(d,[150,58,325,92],(45,40,65)); poly(d,[(180,68),(292,46),(296,28),(184,48)],(220,60,80))
    face(d,222,155,1,"open","grin")
    ell(d,[255,140,292,172],(255,215,90)) # monocle-ish coin eye patch? keep sparkle
    return finish(im)
def j6(): # 嘴硬骑士 shield
    im,d=canvas(); shadow(d,220,400,280)
    line(d,[(195,340),(170,392)],(120,130,150),30); line(d,[(255,340),(285,392)],(120,130,150),30)
    ell(d,[135,380,205,408],(90,100,120)); ell(d,[255,380,325,408],(90,100,120))
    rr(d,[150,205,300,355],35,(175,190,205))
    for y in(245,285,325): d.line([(160,y),(290,y)],fill=(140,155,175),width=7)
    ell(d,[205,240,245,285],(255,210,80))
    line(d,[(290,245),(355,215),(390,240)],(175,190,205),28); ell(d,[375,225,412,262],SKIN)
    poly(d,[(390,235),(435,195),(425,265)],(255,190,60)) # megaphone
    for r in(18,32): d.arc([415-r,205-r,415+r,255+r],300,60,fill=(255,220,120),width=5)
    ell(d,[145,60,300,220],SKIN)
    # helmet
    d.pieslice([138,38,308,205],180,360,fill=(190,205,220),outline=INK,width=6)
    rr(d,[138,118,308,145],10,(150,165,185))
    for i in range(6): poly(d,[(205+i*7,48),(225+i*10,2),(240+i*7,50)],(220,60,70))
    face(d,222,158,1,"open","flat")
    # big shield front-left
    poly(d,[(55,225),(165,205),(165,330),(110,395),(55,330)],(90,140,200))
    poly(d,[(72,240),(148,228),(148,322),(110,370),(72,322)],(120,175,230))
    d.text((88,272),"嘴",font=font(44),fill=(255,255,255))
    ell(d,[98,315,122,340],(255,210,80))
    return finish(im)
def j7(): # 躺平 lying pillow
    im,d=canvas(); shadow(d,220,385,330)
    rr(d,[45,300,395,385],40,(150,200,240)) # blanket bed
    for x in range(70,390,45): d.line([(x,310),(x-15,380)],fill=(120,175,225),width=8)
    rr(d,[35,235,175,330],35,(255,250,240)) # pillow
    ell(d,[85,105,245,265],SKIN)
    d.pieslice([80,88,250,225],180,360,fill=(90,65,55),outline=INK,width=5)
    poly(d,[(105,105),(190,55),(275,95),(230,130),(140,135)],(255,170,200)) # sleep cap
    ell(d,[262,82,300,120],(255,255,255))
    face(d,165,188,1,"closed","smile")
    # body under blanket, arm hugging pillow
    poly(d,[(205,250),(360,275),(395,350),(220,360)],(255,190,210))
    line(d,[(240,285),(185,325),(150,320)],(255,190,210),28); ell(d,[128,300,168,340],SKIN)
    # feet sticking
    ell(d,[365,285,415,325],SKIN); ell(d,[375,325,425,362],SKIN)
    for x,y,s in[(285,95,42),(330,55,54),(380,20,36)]: d.text((x,y),"Z",font=font(s),fill=(170,200,255))
    ell(d,[300,165,355,220],(255,235,170)); d.text((312,180),"躺",font=font(30),fill=INK)
    return finish(im)

JOBS=[("夜宵猎手","蹲姿举串 · 炭火烟气",(245,120,60),j1),("摸鱼高手","靠姿垂钓 · 耳机咸鱼",(80,180,200),j2),("熬夜冠军","驼背捧咖啡 · 黑眼圈",(140,125,200),j3),("干饭大王","马步端碗 · 饭山筷子",(255,170,50),j4),("歪卡常客","举手扇卡 · 披风礼帽",(220,80,140),j5),("嘴硬骑士","大盾挡身 · 喇叭嘴炮",(100,160,220),j6),("躺平勇士","侧躺抱枕 · 睡帽被子",(120,200,160),j7)]
W,H=1680,1180
sheet=Image.new("RGB",(W,H),(15,23,42)); d=ImageDraw.Draw(sheet)
d.text((50,35),"7 职业精细预览 · 姿势各不同，不换皮",font=font(46),fill=(255,255,255))
d.text((50,95),"剪影先行 / 道具放大 / 三档明暗 / 大眼腮红 — 主人挑，点头再进正式游戏",font=font(26),fill=(170,185,210))
for i,(name,desc,acc,fn) in enumerate(JOBS):
    col=i%4; row=i//4; x=40+col*410; y=150+row*510
    if row==1: x=245+(i-4)*410
    d.rounded_rectangle([x,y,x+380,y+480],28,fill=(25,33,52),outline=acc,width=4)
    d.ellipse([x+65,y+25,x+315,y+275],fill=tuple(min(255,c//3+25) for c in acc))
    im=fn().resize((340,340),Image.NEAREST); sheet.paste(im,(x+20,y+5),im)
    d.text((x+28,y+355),name,font=font(40),fill=(255,255,255))
    d.text((x+28,y+412),desc,font=font(25),fill=(185,200,225))
    d.rounded_rectangle([x+28,y+448,x+120,y+472],12,fill=acc)
sheet.save(OUT); print(OUT,sheet.size)
