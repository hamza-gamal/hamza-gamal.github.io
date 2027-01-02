(function () {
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
              '<span>Hamza Gamal</span>' +
            '</a>' +
          '</div>' +
          '<div class="nav-right-actions">' +
            '<ul class="nav-links">' +
              '<li><a href="/#home">Home</a></li>' +
              '<li><a href="/#about">About</a></li>' +
              '<li><a href="/#Services">Services</a></li>' +
              '<li><a href="/#Projects">Projects</a></li>' +
              '<li><a href="/#Skills">Skills</a></li>' +
              '<li><a href="/#Contact">Contact</a></li>' +
            '</ul>' +
            '<div class="nav-phone">' +
              '<span class="icon-nav" role="button" tabindex="0" aria-expanded="false" aria-label="Open menu">' +
                '<span></span><span></span><span></span>' +
              '</span>' +
              '<ul class="nav-links-phone" id="navLinksPhone">' +
                '<li><a href="/#home">Home</a></li>' +
                '<li><a href="/#about">About</a></li>' +
                '<li><a href="/#Services">Services</a></li>' +
                '<li><a href="/#Projects">Projects</a></li>' +
                '<li><a href="/#Skills">Skills</a></li>' +
                '<li><a href="/#Contact">Contact</a></li>' +
              '</ul>' +
            '</div>' +
            '<div class="nav-account-wrap">' +
              '<a href="/" class="nav-user-circle-btn" aria-label="Account">' +
                '<span><i class="fa-solid fa-user"></i></span>' +
              '</a>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</nav>' +
    '</header>' +
    '<main class="error-page">' +
      '<h1>404</h1>' +
      '<p>This page could not be found.</p>' +
      '<div class="error-actions">' +
        '<a href="/" class="error-btn error-btn-primary">Back to Home</a>' +
        '<a href="/codev/" class="error-btn error-btn-ghost">CODEV</a>' +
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
