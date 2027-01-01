# 숫자 너비가 모두 같은 주아 숫자 글꼴(css/num.woff2)을 만든다. 주아는 "1"이 좁아서, 숫자가 바뀔 때마다 글 너비가 달라져 옆의 것이 흔들린다.
# 쓰는 법: pip install fonttools brotli, 그다음 python3 tools/num.py 받은주아.woff2 (@fontsource/jua의 files/jua-latin-400-normal.woff2)
import sys
from fontTools.ttLib import TTFont
from fontTools.subset import Subsetter, Options
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
f = TTFont(sys.argv[1]); o = Options(); o.layout_features = []; o.flavor = 'woff2'; o.name_IDs = [0, 1, 2, 13, 14]
s = Subsetter(o); s.populate(unicodes=range(0x30, 0x3a)); s.subset(f)
cm, hm, gs = f.getBestCmap(), f['hmtx'], f.getGlyphSet()
wide, new = max(hm[g][0] for g in cm.values()), {}
for g in cm.values():   # 가장 넓은 숫자에 맞추고 글자는 가운데에 둔다
    d = round((wide - hm[g][0]) / 2); p = TTGlyphPen(gs); gs[g].draw(TransformPen(p, (1, 0, 0, 1, d, 0))); new[g] = p.glyph()
for g, x in new.items(): f['glyf'][g] = x; x.recalcBounds(f['glyf']); hm[g] = (wide, x.xMin)
for n in f['name'].names:
    if n.nameID == 1: n.string = 'Game Num'
f.flavor = 'woff2'; f.save('css/num.woff2'); print(wide, sorted(cm))
