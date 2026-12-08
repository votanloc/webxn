function calculateEGFR() {

    const creatinine =
        parseFloat(
            document.getElementById("creatinine").value
        );


    const birthYear =
        parseInt(
            document.getElementById("birthYear").value
        );


    const gender =
        document.getElementById("gender").value;


    const unit =
        document.getElementById("unit").value;


    if (
        isNaN(creatinine) ||
        creatinine <= 0
    ) {

        alert(
            "Vui lòng nhập Creatinine hợp lệ."
        );

        return;
    }


    if (isNaN(birthYear)) {

        alert(
            "Vui lòng nhập năm sinh."
        );

        return;
    }


    const currentYear =
        new Date().getFullYear();


    const age =
        currentYear - birthYear;


    if (
        age <= 0 ||
        age > 120
    ) {

        alert(
            "Năm sinh không hợp lệ."
        );

        return;
    }


    /*
        Nếu nhập µmol/L
        chuyển sang mg/dL
    */

    let scr =
        creatinine;


    if (unit === "umol") {

        scr =
            creatinine / 88.4;

    }


    /*
        MDRD IDMS

        eGFR =
        175 × Scr^-1.154
        × tuổi^-0.203
        × 0.742 nếu nữ
    */

    let egfr =
        175 *
        Math.pow(scr, -1.154) *
        Math.pow(age, -0.203);


    if (gender === "female") {

        egfr *= 0.742;

    }


    egfr =
        Math.round(
            egfr * 10
        ) / 10;


    document
        .getElementById("egfrResult")
        .classList.remove("d-none");


    document
        .getElementById("egfrValue")
        .innerHTML =
            `${egfr} mL/min/1.73m²`;


    let description;


    if (egfr >= 90) {

        description =
            "G1 - Bình thường hoặc tăng";

    }
    else if (egfr >= 60) {

        description =
            "G2 - Giảm nhẹ";

    }
    else if (egfr >= 45) {

        description =
            "G3a - Giảm nhẹ đến trung bình";

    }
    else if (egfr >= 30) {

        description =
            "G3b - Giảm trung bình đến nặng";

    }
    else if (egfr >= 15) {

        description =
            "G4 - Giảm nặng";

    }
    else {

        description =
            "G5 - Giảm rất nặng";

    }


    document
        .getElementById("egfrDescription")
        .innerHTML =
            description;
}