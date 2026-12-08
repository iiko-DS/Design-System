/* auto-mode.js — автоматический мобильный режим ДС по ширине окна.
   Вешает data-mode="mobile" на <html>, когда ширина окна ≤ 375px, и снимает
   обратно, когда ширина больше. Это и есть «подстановка мобильных
   компонентов»: весь мобильный слой ДС (modes.css + components-mobile)
   срабатывает по атрибуту data-mode="mobile".

   Подключение (одна строка, рядом должны быть подключены
   components-mobile/modes.css и components-mobile/components/index.css):

       <script src="путь/до/Design-System/components-mobile/auto-mode.js" defer></script>

   Либо флагом у connect.js: <script src=".../connect.js" data-auto-mobile defer>
   — тогда и мобильные стили, и этот скрипт подтянутся сами.

   Порог 375px — единый «телефонный» брейкпоинт мобильного слоя ДС. */
(function () {
  'use strict';
  /* 375.98, а не 375: при дробном DPR (zoom/масштаб) ширина может быть
     375.0000… и не попадать в `max-width: 375px`. 375.98 ловит ровно 375
     и меньше. */
  var MQ = '(max-width: 375.98px)';
  function apply(mq) {
    if (mq.matches) document.documentElement.setAttribute('data-mode', 'mobile');
    else document.documentElement.removeAttribute('data-mode');
  }
  if (!window.matchMedia) return;
  var mq = window.matchMedia(MQ);
  apply(mq);
  if (mq.addEventListener) mq.addEventListener('change', apply);
  else if (mq.addListener) mq.addListener(apply);   /* старый Safari */
})();
