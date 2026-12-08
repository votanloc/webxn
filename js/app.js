function showPage(pageName) {

    const pages =
        document.querySelectorAll(".page");


    pages.forEach(page => {

        page.classList.add("d-none");

    });


    const page =
        document.getElementById(pageName);


    if (page) {

        page.classList.remove("d-none");

    }


    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


document.addEventListener(
    "DOMContentLoaded",
    function () {

        showPage("home");

    }
);