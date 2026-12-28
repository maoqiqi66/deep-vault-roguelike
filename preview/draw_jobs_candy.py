from PIL import Image, ImageDraw, ImageFont
import math, random
OUT="/home/hatch/workspace/clawhunt/16310/preview/7职业-C糖果像素排列-2005更新.png"
S=96; SC=6; OL=(26,16,51,255); SKIN=(255,227,194,255); BLUSH=(255,150,170,255)
def C(h): return tuple(int(h[i:i+2],16) for i in (0,2,4))+(255,)
def new(): 
    im=Image.new("RGBA",(S,S),(0,0,0,0)); return im,ImageDraw.Draw(im)
def E(d,b,f,o=OL,w=2): d.ellipse(b,fill=f,outline=o,width=w)
def R(d,b,f,o=OL,w=2): d.rectangle(b,fill=f,outline=o,width=w)
def P(d,pts,f,o=OL,w=2): d.polygon(pts,fill=f,outline=o); 
def L(d,pts,f,w=3): d.line(pts,fill=f,width=w)
def spark(d,x,y,c,s=4):
    L(d,[(x-s,y),(x+s,y)],c,2);L(d,[(x,y-s),(x,y+s)],c,2);d.point((x,y),fill=(255,255,255,255))
def face(d,eye,expr="open",dy=0):
    E(d,[30,26+dy,66,60+dy],SKIN)
    # blush
    E(d,[33,47+dy,41,51+dy],BLUSH,BLUSH,1);E(d,[55,47+dy,63,51+dy],BLUSH,BLUSH,1)
    if expr=="sleep":
        L(d,[(36,44+dy),(43,46+dy)],OL,3);L(d,[(53,46+dy),(60,44+dy)],OL,3)
        E(d,[45,50+dy,51,54+dy],C("c25b6e"))
    elif expr=="wink":
        E(d,[36,38+dy,44,49+dy],(255,255,255,255));E(d,[37,39+dy,43,48+dy],eye);E(d,[39,41+dy,42,44+dy],OL,OL,1);d.point((40,42+dy),fill=(255,255,255,255))
        L(d,[(53,44+dy),(60,43+dy)],OL,3)
        d.arc([43,46+dy,54,55+dy],15,150,fill=C("a83a4a"),width=2)
    elif expr=="yell":
        E(d,[35,37+dy,44,48+dy],(255,255,255,255));E(d,[36,38+dy,43,47+dy],eye);d.point((39,41+dy),fill=(255,255,255,255))
        E(d,[52,37+dy,61,48+dy],(255,255,255,255));E(d,[53,38+dy,60,47+dy],eye);d.point((56,41+dy),fill=(255,255,255,255))
        E(d,[43,49+dy,53,58+dy],C("7a2436"));E(d,[45,54+dy,51,57+dy],C("ff8fa0"),C("ff8fa0"),1)
    else:
        for x in (35,52):
            E(d,[x,37+dy,x+9,49+dy],(255,255,255,255));E(d,[x+1,38+dy,x+8,48+dy],eye)
            E(d,[x+3,41+dy,x+6,46+dy],OL,OL,1);d.point((x+3,40+dy),fill=(255,255,255,255));d.point((x+6,45+dy),fill=(255,255,255,255))
        d.arc([43,46+dy,53,54+dy],15,150,fill=C("a83a4a"),width=2)
def hair_top(d,col,hi,style="bob"):
    if style=="spiky":
        pts=[(28,42),(26,24),(34,30),(36,16),(44,26),(50,13),(56,25),(64,16),(64,30),(70,24),(68,44),(60,34),(52,38),(44,34),(36,38)]
        P(d,pts,col)
    elif style=="messy":
        pts=[(27,58),(24,34),(30,20),(38,26),(42,14),(50,24),(58,14),(62,26),(70,20),(68,40),(72,58),(62,50),(64,36),(56,30),(48,34),(40,30),(32,38),(34,52)]
        P(d,pts,col)
    else:
        E(d,[26,13,70,40],col)
        P(d,[(27,30),(69,30),(64,38),(56,31),(48,38),(40,31),(32,38)],col)
        R(d,[24,30,32,58],col);R(d,[64,30,72,58],col)
    # highlights
    for x,y in [(36,22),(46,19),(57,22)]:
        L(d,[(x,y),(x+4,y+3)],hi,3)
def body(d,outfit,accent,legs="stand"):
    P(d,[(36,58),(60,58),(64,78),(32,78)],outfit)
    L(d,[(48,60),(48,76)],accent,3)
    if legs=="sit":
        E(d,[30,76,47,86],accent);E(d,[50,76,67,86],accent)
        E(d,[28,83,42,90],(255,255,255,255));E(d,[55,83,69,90],(255,255,255,255))
    elif legs=="wide":
        L(d,[(40,77),(33,88)],SKIN,7);L(d,[(56,77),(63,88)],SKIN,7)
        E(d,[25,86,39,92],accent);E(d,[57,86,71,92],accent)
    else:
        L(d,[(42,77),(41,88)],SKIN,7);L(d,[(54,77),(55,88)],SKIN,7)
        E(d,[34,86,47,92],accent);E(d,[50,86,63,92],accent)

def j1():
    im,d=new()
    # flame skewer left diagonal
    for x,y,r,c in [(8,30,9,"ff7a1a"),(14,22,7,"ffb020"),(6,40,7,"ff5a2a"),(18,32,5,"ffd23e")]:
        E(d,[x-r,y-r,x+r,y+r],C(c),C(c),1)
    L(d,[(4,18),(38,66)],C("8a5a2b"),3)
    for i,(x,y) in enumerate([(12,30),(19,40),(26,50)]):
        E(d,[x-7,y-6,x+7,y+6],C("a84e22"));L(d,[(x-4,y-3),(x+3,y+2)],C("ffd9a0"),2)
        if i<2: R(d,[x+3,y+4,x+9,y+9],C("57c93e"))
    body(d,C("fff3d6"),C("e83a3a"),"wide")
    R(d,[40,62,56,76],C("ffe9b8"));spark(d,48,68,C("ff8a1a"),3)
    L(d,[(37,63),(27,52)],SKIN,7);L(d,[(59,63),(66,72)],SKIN,7)
    # twin buns
    E(d,[18,6,40,28],C("ff8a1a"));E(d,[56,6,78,28],C("ff8a1a"))
    E(d,[24,10,32,17],C("ffb84d"),C("ffb84d"),1);E(d,[62,10,70,17],C("ffb84d"),C("ffb84d"),1)
    face(d,C("e86a00"));hair_top(d,C("ff8a1a"),C("ffc46b"))
    R(d,[28,24,68,29],C("e83a3a"));spark(d,48,20,C("ff4d6d"),4)
    return im
def j2():
    im,d=new()
    # fishing rod + fish right
    L(d,[(62,44),(86,8)],C("8a5a2b"),3);L(d,[(86,8),(86,30)],(255,255,255,255),1)
    E(d,[83,28,89,36],C("ff4d4d"))
    E(d,[58,42,92,74],C("3fa9e0"));P(d,[(88,48),(96,40),(96,72),(88,66)],C("ff9a2a"))
    for x in (68,76,84): d.arc([x,48,x+10,68],270,90,fill=C("bfeaff"),width=2)
    E(d,[63,50,71,58],(255,255,255,255));E(d,[65,52,69,56],OL,OL,1)
    body(d,C("12b5a5"),C("0a7a72"),"sit")
    # fish logo
    E(d,[42,66,54,73],(255,255,255,255),(255,255,255,255),1);P(d,[(54,66),(59,63),(59,76),(54,73)],(255,255,255,255))
    L(d,[(37,64),(28,76)],SKIN,7)
    face(d,C("0a8a7a"),"wink");hair_top(d,C("12c2b2"),C("7ff0e0"),"messy")
    # headphones
    d.arc([24,14,72,52],180,360,fill=OL,width=5)
    R(d,[22,34,31,50],C("0a5a6e"));R(d,[65,34,74,50],C("0a5a6e"))
    E(d,[24,39,29,45],C("2ee6d6"),C("2ee6d6"),1)
    return im
def j3():
    im,d=new()
    body(d,C("3b2a6e"),C("8a6bff"),"sit")
    face(d,C("7a4dff"),"sleep");hair_top(d,C("5b3bb8"),C("a98aff"),"messy")
    # moon clip
    d.arc([30,20,42,32],90,270,fill=C("ffd23e"),width=4);spark(d,40,34,C("ffd23e"),3)
    # big mug front
    R(d,[34,60,66,86],(255,255,255,255));E(d,[34,56,66,66],C("6b3bb8"))
    d.arc([62,64,76,82],270,90,fill=OL,width=4)
    d.arc([43,68,55,80],90,270,fill=C("9a6bff"),width=4);spark(d,56,72,C("c9a8ff"),3)
    L(d,[(38,54),(41,48),(38,43)],(220,220,255,255),2);L(d,[(60,54),(63,48),(60,43)],(220,220,255,255),2)
    E(d,[30,66,40,74],SKIN);E(d,[60,66,70,74],SKIN)
    for i,(x,y) in enumerate([(78,18),(86,28),(80,38)]):
        L(d,[(x,y),(x+6,y)],C("8a9aff"),2);L(d,[(x+6,y),(x,y+5)],C("8a9aff"),2);L(d,[(x,y+5),(x+6,y+5)],C("8a9aff"),2)
    return im
def j4():
    im,d=new()
    body(d,C("e83a3a"),C("ffd23e"),"wide")
    P(d,[(38,58),(48,58),(44,76),(34,74)],(255,255,255,255));P(d,[(58,58),(48,58),(52,76),(62,74)],(255,255,255,255))
    L(d,[(37,63),(26,72)],SKIN,8);E(d,[20,70,30,80],SKIN)
    face(d,C("8a4a12"),"yell");hair_top(d,C("23202e"),C("5a5470"),"spiky")
    R(d,[28,28,68,35],C("e83a3a"));P(d,[(68,28),(80,24),(76,34),(68,35)],(255,255,255,255))
    # rice bowl right
    E(d,[56,50,94,66],(255,255,255,255))
    for x,y in [(64,54),(74,52),(84,54),(69,58),(80,58)]: E(d,[x,y,x+6,y+4],C("fff6e0"),C("d9c9a8"),1)
    E(d,[72,48,86,58],(255,255,255,255));E(d,[76,50,82,56],C("ff9a1a"),C("ff9a1a"),1)
    P(d,[(56,62),(94,62),(86,80),(64,80)],C("2a6ee0"))
    for y in (67,72): L(d,[(60,y),(90,y)],(255,255,255,255),2)
    L(d,[(84,50),(94,36)],C("8a5a2b"),3);L(d,[(88,52),(96,40)],C("8a5a2b"),3)
    E(d,[58,70,68,78],SKIN)
    return im
def j5():
    im,d=new()
    # cape
    P(d,[(36,56),(60,56),(76,90),(62,84),(48,92),(34,84),(20,90)],C("ff4d9a"))
    body(d,C("2a2038"),C("ff8ac2"),"wide")
    L(d,[(37,63),(28,54)],SKIN,7)
    face(d,C("ff2a8a"),"wink");hair_top(d,C("ff6bb5"),C("ffc2dd"))
    # long curls
    for x in (24,66):
        for y in (52,62,72): E(d,[x,y,x+12,y+12],C("ff6bb5"))
    # top hat tilted
    P(d,[(30,22),(58,12),(64,28),(36,36)],C("23202e"));E(d,[24,28,70,40],C("23202e"))
    spark(d,44,22,C("ffd23e"),4);R(d,[34,28,62,33],C("ff4d9a"))
    # cards fan right
    for i,(x,y,a) in enumerate([(66,44,-18),(74,40,0),(82,44,18)]):
        card=Image.new("RGBA",(16,24),(0,0,0,0));cd=ImageDraw.Draw(card)
        R(cd,[1,1,15,23],(255,255,255,255));R(cd,[3,3,13,21],C(["7a4dff","ff4d9a","2a9ae0"][i]),C(["7a4dff","ff4d9a","2a9ae0"][i]),1)
        spark(cd,8,12,C("ffd23e"),4)
        card=card.rotate(a,expand=True,resample=Image.NEAREST)
        im.alpha_composite(card,(x,y))
    E(d,[62,64,72,72],SKIN)
    return im
def j6():
    im,d=new()
    # cape
    P(d,[(58,56),(72,62),(78,90),(58,84)],C("1a9a4a"))
    body(d,C("c8d2e0"),C("1a9a4a"))
    # shield left
    P(d,[(8,52),(34,46),(34,74),(21,88),(8,74)],C("e8eef6"))
    P(d,[(13,56),(29,52),(29,72),(21,82),(13,72)],C("ffd23e"))
    L(d,[(21,54),(21,80)],C("8a97a8"),4);E(d,[17,52,25,62],C("57c93e"))
    face(d,C("1a9a4a"),"yell")
    # helmet
    d.pieslice([24,8,72,52],180,360,fill=C("c8d2e0"),outline=OL,width=2);R(d,[28,28,68,34],C("aab6c8"));R(d,[24,34,34,56],C("aab6c8"));R(d,[62,34,72,56],C("aab6c8"))
    for x in range(30,68,8): L(d,[(x,16),(x,30)],C("8a97a8"),2)
    # plume
    P(d,[(48,14),(30,2),(18,8),(28,16),(20,22),(38,20),(48,24)],C("1ac95e"))
    # megaphone right
    P(d,[(58,50),(84,40),(84,66),(58,58)],C("ffb020"));E(d,[80,38,90,68],C("ffd23e"))
    E(d,[83,46,88,60],C("b86a00"),C("b86a00"),1)
    for x,y in [(92,42),(94,53),(92,64)]: L(d,[(90,y),(x,y-3)],C("ffd23e"),3)
    E(d,[58,60,68,68],SKIN)
    return im
def j7():
    im,d=new()
    # blanket
    P(d,[(40,62),(78,58),(94,86),(50,92),(34,80)],C("7a9aff"))
    for x,y in [(58,72),(74,66),(84,80),(64,84)]: spark(d,x,y,(255,255,255,255),3)
    d.arc([70,74,80,84],90,270,fill=C("ffd23e"),width=3)
    # cat pillow left
    E(d,[4,62,44,92],(255,250,240,255))
    P(d,[(8,66),(12,52),(22,62)],(255,250,240,255));P(d,[(28,62),(38,52),(40,66)],(255,250,240,255))
    P(d,[(12,62),(14,56),(19,61)],C("ffb8cc"));P(d,[(32,61),(37,56),(37,63)],C("ffb8cc"))
    L(d,[(14,76),(20,78)],OL,2);L(d,[(28,78),(34,76)],OL,2)
    E(d,[21,79,27,83],C("ff8aa8"),C("ff8aa8"),1)
    E(d,[10,80,16,84],BLUSH,BLUSH,1);E(d,[32,80,38,84],BLUSH,BLUSH,1)
    # pajama body leaning
    P(d,[(38,56),(62,56),(66,80),(36,80)],C("ffb8d9"))
    L(d,[(42,66),(30,76)],C("ffb8d9"),9);E(d,[26,74,34,82],SKIN)
    face(d,C("ff6b9a"),"sleep");hair_top(d,C("ffa8c8"),C("ffd6e8"))
    # nightcap
    P(d,[(28,28),(44,8),(72,10),(88,26),(74,30),(58,20),(40,34)],C("ff8ac2"))
    for x,y in [(48,16),(62,14),(74,22)]: d.point((x,y),fill=(255,255,255,255));E(d,[x-1,y-1,x+2,y+2],(255,255,255,255),(255,255,255,255),1)
    E(d,[84,24,94,34],(255,255,255,255))
    R(d,[27,26,69,33],(255,255,255,255))
    for i,(x,y) in enumerate([(82,10),(89,20)]):
        L(d,[(x,y),(x+6,y)],C("8a9aff"),2);L(d,[(x+6,y),(x,y+5)],C("8a9aff"),2);L(d,[(x,y+5),(x+6,y+5)],C("8a9aff"),2)
    return im

jobs=[("夜宵猎手",j1,"ff8a1a"),("摸鱼高手",j2,"12c2b2"),("熬夜冠军",j3,"8a6bff"),("干饭大王",j4,"ff4d4d"),
      ("歪卡常客",j5,"ff6bb5"),("嘴硬骑士",j6,"57c93e"),("躺平勇士",j7,"ffa8c8")]
random.seed(7)
CW,CH=4,2; cell=620; W=CW*cell; H=CH*cell+90
bg=Image.new("RGB",(W,H),(10,14,38));d=ImageDraw.Draw(bg)
for y in range(0,H,46):
    for x in range(0,W,46):
        d.rectangle([x,y,x+44,y+44],outline=(22,30,66))
for _ in range(260):
    x,y=random.randrange(W),random.randrange(H);c=random.choice([(120,180,255),(255,210,120),(255,160,210),(160,255,220)])
    d.point((x,y),fill=c)
    if random.random()<.18: d.line([(x-5,y),(x+5,y)],fill=c);d.line([(x,y-5),(x,y+5)],fill=c)
font=ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",44)
tfont=ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",40)
d.text((W//2,42),"C 糖果像素 · 7 职业",font=tfont,fill=(255,224,150),anchor="mm")
for i,(name,fn,glow) in enumerate(jobs):
    col=i%4;row=i//4
    if row==1: col=i-4; cx=int((col+0.5)*(W/3)) if False else int((i-3.5)*(W/4))+cell//2
    # center 3 in second row: offset half cell
    x0=col*cell+(cell//2 if row==1 else 0); y0=90+row*cell
    cx,cy=x0+cell//2,y0+cell//2-30
    g=C(glow)
    for r,a in [(250,26),(205,36),(165,46)]:
        ov=Image.new("RGBA",(W,H),(0,0,0,0));od=ImageDraw.Draw(ov)
        od.ellipse([cx-r,cy-r,cx+r,cy+r],fill=g[:3]+(a,));bg.paste(Image.alpha_composite(bg.convert("RGBA"),ov).convert("RGB"),(0,0));d=ImageDraw.Draw(bg)
    # platform
    d.ellipse([cx-190,cy+205,cx+190,cy+265],fill=(30,42,92),outline=(90,120,220),width=4)
    d.ellipse([cx-150,cy+218,cx+150,cy+252],fill=(42,58,120))
    spr=fn().resize((S*SC,S*SC),Image.NEAREST)
    bg.paste(spr,(cx-S*SC//2,cy-S*SC//2+10),spr)
    d=ImageDraw.Draw(bg)
    # name pill
    tw=d.textlength(name,font=font)
    d.rounded_rectangle([cx-tw/2-26,y0+cell-78,cx+tw/2+26,y0+cell-14],28,fill=(18,22,54),outline=g[:3],width=4)
    d.text((cx,y0+cell-46),name,font=font,fill=(255,255,255),anchor="mm")
bg.save(OUT);print(OUT,bg.size)
