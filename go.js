// TikTok ve Instagram'in ic tarayicisi App Store yonlendirmesini acamiyor.
// Dugme once Safari'yi acmayi dener; acilmazsa elle acma adimi gorunur.
(function () {
  var ua = navigator.userAgent;
  var button = document.getElementById("open");
  var help = document.getElementById("help");
  var store = button.href;
  if (/Android/i.test(ua)) {
    button.hidden = true;
    document.getElementById("android").hidden = false;
    return;
  }
  if (!/iPhone|iPad|iPod/i.test(ua)) return;
  if (!/Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|trill|Bytedance/i.test(ua)) {
    location.replace(store);
    return;
  }
  button.href = store.replace("https://", "x-safari-https://");
  button.addEventListener("click", function () {
    setTimeout(function () {
      if (!document.hidden) help.hidden = false;
    }, 1500);
  });
})();
