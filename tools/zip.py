#!/usr/bin/env python3
"""离线包：download/jisuanjikexue-jiangyu-site.zip"""
import zipfile,glob,os
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..');os.makedirs('download',exist_ok=True);N='jisuanjikexue-jiangyu'
F=sorted(glob.glob('*.html')+[f for f in glob.glob('assets/**/*',recursive=True) if os.path.isfile(f) and 'preview' not in f]+['README.md','LICENSE','data/cities.csv'])
with zipfile.ZipFile(f'download/{N}-site.zip','w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for f in F: z.write(f,f'{N}/{f}')
    z.writestr(f'{N}/使用说明.txt','解压以后，双击 index.html 就能看，不用联网，不用装别的东西。\r\n推荐用近几年的 Chrome、Edge、Safari 或 Firefox。\r\n在线版：https://wanglu2016.github.io/jisuanjikexue-jiangyu/\r\n')
print(os.path.getsize(f'download/{N}-site.zip')/1e6,'MB',len(F))
