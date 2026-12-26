#!/usr/bin/env python3
"""按页面实际用字裁剪字体。用法：python3 tools/fonts.py 思源黑体目录 unifont.otf"""
import sys,glob,os,subprocess
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..');noto,uni=sys.argv[1:3]
base=set(map(chr,range(32,127)))|set('　，。、；：？！“”‘’（）《》【】—…·×÷±≈≠≤≥→←↑↓½¼¾°▶❚−πωΩλεδσ√∞∑²³¹⁰⁴⁵⁶⁷⁸⁹ⁿ∈∧∨¬⊕')
def chars(fs):
    t=set(base)
    for f in fs: t|=set(open(f,encoding='utf-8').read())
    return ''.join(sorted(c for c in t if ord(c)>=32))
al=glob.glob('*.html')+glob.glob('assets/*.js')+glob.glob('assets/*.css');open('tools/out/zi-dz.txt','w').write(chars(al))
# 正文字体不收诗里才有的生僻字：那些只用点阵字显示
open('tools/out/zi-hs.txt','w').write(chars([f for f in al if 'd-shi' not in f])+'东冬江支微鱼虞齐佳灰真文元寒删先萧肴豪歌麻阳庚青蒸尤侵覃盐咸平上去入')
os.makedirs('assets/fonts',exist_ok=True)
def sub(src,dst,extra=()): subprocess.run(['pyftsubset',src,'--text-file=tools/out/zi-'+('dz' if 'dz' in dst else 'hs')+'.txt','--flavor=woff2','--layout-features=kern,locl','--no-hinting','--desubroutinize','--output-file='+dst,*extra],check=True)
sub(noto+'/NotoSansSC-Regular.otf','assets/fonts/hs-400.woff2');sub(noto+'/NotoSansSC-Bold.otf','assets/fonts/hs-700.woff2');sub(uni,'assets/fonts/dz.woff2')
open('assets/fonts/fonts.css','w').write('''@font-face{font-family:HS;font-weight:400;font-display:swap;src:url(hs-400.woff2) format("woff2")}
@font-face{font-family:HS;font-weight:700;font-display:swap;src:url(hs-700.woff2) format("woff2")}
@font-face{font-family:DZ;font-weight:400;font-display:swap;src:url(dz.woff2) format("woff2")}
''');print([(f,os.path.getsize(f)) for f in glob.glob('assets/fonts/*.woff2')])
