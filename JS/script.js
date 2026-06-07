document.addEventListener('DOMContentLoaded', function() {
    var sidebarToggle = document.getElementById('sidebarToggle'); // The menu button on navbar
    var closeSidebar = document.getElementById('closeSidebar');   // The X button inside menu
    var sidebarContainer = document.getElementById('sidebar-container');

    // Open Sidebar
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', function(e) {
            e.preventDefault();
            sidebarContainer.classList.add('toggled');
        });
    }

    // Close Sidebar (X Button)
    if (closeSidebar) {
        closeSidebar.addEventListener('click', function() {
            sidebarContainer.classList.remove('toggled');
        });
    }

    // Close sidebar if a link is clicked (for mobile UX)
    var menuItems = sidebarContainer.querySelectorAll('.list-group-item-action');
    menuItems.forEach(item => {
        item.addEventListener('click', function() {
            if (window.innerWidth < 992) {
                sidebarContainer.classList.remove('toggled');
            }
        });
    });
});