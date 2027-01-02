import { defineComponent, h } from 'vue'

const REVEAL = `(function(){try{var host=document.currentScript&&document.currentScript.previousElementSibling;if(!host||!host.getClientRects().length)return;var items=host.querySelectorAll('[aria-current="page"]');var item=null;for(var i=0;i<items.length;i++){if(!items[i].closest('[aria-hidden="true"],[inert]')){item=items[i];break}}if(!item)return;var box=item.parentElement;while(box&&box!==host&&box.scrollHeight<=box.clientHeight)box=box.parentElement;if(!box||box===host)return;var top=item.getBoundingClientRect().top-box.getBoundingClientRect().top;if(top<0||top+item.offsetHeight>box.clientHeight)box.scrollTop+=top-box.clientHeight/2}catch(e){}})()`

export default defineComponent({
  name: 'SidebarReveal',
  setup: () => () => h('script', { innerHTML: REVEAL })
})
