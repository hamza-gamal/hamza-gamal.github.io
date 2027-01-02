(function () {
  var isGh = location.hostname.indexOf("github.io") !== -1;
  var cfg = window.__CODEV_404_CONFIG || {};
  var slug = cfg.slug || "";
  var backLabel = cfg.backLabel || "Back to Home";
  var altLabel = cfg.altLabel || "CODEV";
  var altHref = cfg.altHref || "/codev/";

  var appUrl = isGh && slug ? "/" + slug + "/" : "/";
  if (!slug) appUrl = "/";

  var navHtml =
    '<div class="bg-glow" aria-hidden="true"></div>' +
    '<header>' +
      '<nav class="navbar">' +
        '<div class="nav-container">' +
          '<div class="logo">' +
            '<a href="/">' +
              '<div class="img-logo">' +
                '<img class="image-logo" src="/images/HG.png" alt="logo" />' +
                '<img class="image-logo-2" src="/images/HG.png" alt="logo" />' +
              '</div>' +
              'Hamza Gamal' +
            '</a>' +
          '</div>' +
          '<div class="nav-phone">' +
            '<span class="icon-nav"><span></span><span></span><span></span></span>' +
            '<div class="nav-links-phone">' +
              '<li><a href="/#home">Home</a></li>' +
              '<li><a href="/#about">About</a></li>' +
              '<li><a href="/#Services">Services</a></li>' +
              '<li><a href="/#Projects">Projects</a></li>' +
              '<li><a href="/#Skills">Skills</a></li>' +
              '<li><a href="/#Contact">Contact</a></li>' +
            '</div>' +
          '</div>' +
          '<ul class="nav-links">' +
            '<li><a href="/#home">Home</a></li>' +
            '<li><a href="/#about">About</a></li>' +
            '<li><a href="/#Services">Services</a></li>' +
            '<li><a href="/#Projects">Projects</a></li>' +
            '<li><a href="/#Skills">Skills</a></li>' +
            '<li><a href="/#Contact">Contact</a></li>' +
          '</ul>' +
        '</div>' +
      '</nav>' +
    '</header>' +
    '<main class="error-page">' +
      '<h1>404</h1>' +
      '<p>This page could not be found.</p>' +
      '<div class="error-actions">' +
        '<a href="' + appUrl + '" class="error-btn error-btn-primary">' + backLabel + '</a>' +
        '<a href="' + altHref + '" class="error-btn error-btn-ghost">' + altLabel + '</a>' +
      '</div>' +
    '</main>';

  var mount = document.getElementById("shared404Root");
  if (mount) {
    mount.innerHTML = navHtml;
  }

  var iconNav = document.querySelector(".icon-nav");
  var navPhoneMenu = document.querySelector(".nav-links-phone");
  if (iconNav && navPhoneMenu) {
    iconNav.addEventListener("click", function (e) {
      e.stopPropagation();
      navPhoneMenu.classList.toggle("active");
    });
    document.addEventListener("click", function () {
      navPhoneMenu.classList.remove("active");
    });
  }
})();
