(function(){const P=[['index.html','疆域'],['ta.html','塔'],['yuyan.html','语言'],['diji.html','地基'],['nan.html','难'],['xueshi.html','学诗'],['dutu.html','读图']];
const here=(location.pathname.split('/').pop()||'index.html');const h=document.createElement('header');h.className='top';
h.innerHTML='<a class="name" href="index.html">计算机科学疆域图</a><nav aria-label="页面">'+P.map(([u,n])=>`<a href="${u}"${u===here?' aria-current="page"':''}>${n}</a>`).join('')+'</nav><a class="src" href="https://github.com/wanglu2016/jisuanjikexue-jiangyu">源码与数据</a>';
document.body.prepend(h);const c=h.querySelector('[aria-current]');if(c)c.scrollIntoView({inline:'center',block:'nearest'});
const f=document.querySelector('.foot');if(f)f.innerHTML='同一系列：'+[['人类知识','zhishi'],['数学','shuxue'],['生物学','shengwuxue'],['神经科学','shenjingkexue'],['材料学','cailiaoxue'],['经济学','jingjixue'],['哲学','zhexue'],['文学','wenxue']].map(([n,u])=>`<a href="https://wanglu2016.github.io/${u}-jiangyu/">${n}</a>`).join('、')+'，其余在 <a href="https://github.com/wanglu2016">github.com/wanglu2016</a>。文字 CC BY 4.0，代码 MIT。';
})();
