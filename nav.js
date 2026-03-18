(function() {
    var user = JSON.parse(localStorage.getItem('currentUser') || 'null');

    var profileLink = document.querySelector('.nav a[href="profile.html"]');
    if (profileLink && !user) profileLink.style.display = 'none';

    var adminLink = document.querySelector('.nav a.admin-link');
    if (adminLink && (!user || user.role !== 'admin')) adminLink.style.display = 'none';

    var authLink = document.querySelector('.nav .btn-nav');
    if (authLink && user) {
        authLink.textContent = 'Выйти';
        authLink.href = '#';
        authLink.onclick = function(e) {
            e.preventDefault();
            localStorage.removeItem('currentUser');
            window.location.href = 'index2.html';
        };
    }

    var burger = document.querySelector('.burger-btn');
    var nav = document.querySelector('.nav');
    if (burger && nav) {
        burger.addEventListener('click', function() {
            nav.classList.toggle('open');
            burger.classList.toggle('active');
        });
    }
})();
