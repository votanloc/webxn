/* =========================================
   THAY ĐỔI LOẠI CONVERT
========================================= */

function changeConvertType() {

    const type =
        document.getElementById(
            "convertType"
        ).value;


    const pdfBox =
        document.getElementById(
            "pdfConvertBox"
        );


    const imageBox =
        document.getElementById(
            "imageConvertBox"
        );


    if (
        type === "jpg-pdf" ||
        type === "png-pdf"
    ) {

        pdfBox.classList.add(
            "d-none"
        );

        imageBox.classList.remove(
            "d-none"
        );

    }
    else {

        imageBox.classList.add(
            "d-none"
        );

        pdfBox.classList.remove(
            "d-none"
        );

    }
}



/* =========================================
   CONVERT
========================================= */

async function convertFile() {

    const type =
        document.getElementById(
            "convertType"
        ).value;


    if (type === "pdf-word") {

        await convertPdfToWord();

    }

    else if (type === "pdf-jpg") {

        await convertPdfToImage(
            "jpeg"
        );

    }

    else if (type === "pdf-png") {

        await convertPdfToImage(
            "png"
        );

    }

    else if (
        type === "jpg-pdf" ||
        type === "png-pdf"
    ) {

        await convertImagesToPdf();

    }
}



/* =========================================
   PDF → JPG / PNG
========================================= */

async function convertPdfToImage(
    format
) {

    const input =
        document.getElementById(
            "pdfConvertFile"
        );


    const status =
        document.getElementById(
            "convertStatus"
        );


    const button =
        document.getElementById(
            "btnConvert"
        );


    if (
        !input.files ||
        input.files.length === 0
    ) {

        status.innerHTML = `
            <div class="alert alert-warning">
                Vui lòng chọn file PDF.
            </div>
        `;

        return;
    }


    try {

        button.disabled = true;

        button.innerHTML =
            "⏳ Đang convert...";


        const file =
            input.files[0];


        const data =
            await file.arrayBuffer();


        const pdf =
            await pdfjsLib.getDocument({
                data: data
            }).promise;


        const zip =
            new JSZip();


        for (
            let i = 1;
            i <= pdf.numPages;
            i++
        ) {

            status.innerHTML = `
                <div class="alert alert-info">
                    Đang xử lý trang
                    ${i}/${pdf.numPages}
                </div>
            `;


            const page =
                await pdf.getPage(i);


            const viewport =
                page.getViewport({
                    scale: 2
                });


            const canvas =
                document.createElement(
                    "canvas"
                );


            const context =
                canvas.getContext(
                    "2d"
                );


            canvas.width =
                viewport.width;


            canvas.height =
                viewport.height;


            await page.render({

                canvasContext:
                    context,

                viewport:
                    viewport

            }).promise;


            const mime =
                format === "jpeg"
                    ? "image/jpeg"
                    : "image/png";


            const blob =
                await new Promise(
                    resolve => {

                        canvas.toBlob(
                            resolve,
                            mime,
                            0.92
                        );

                    }
                );


            const extension =
                format === "jpeg"
                    ? "jpg"
                    : "png";


            zip.file(
                `Trang_${i}.${extension}`,
                blob
            );

        }


        const zipBlob =
            await zip.generateAsync({
                type: "blob"
            });


        const name =
            file.name.replace(
                /\.pdf$/i,
                ""
            );


        downloadBlob(
            zipBlob,
            `${name}_${format.toUpperCase()}.zip`
        );


        status.innerHTML = `
            <div class="alert alert-success">
                ✅ Convert thành công.
                <br>
                File ZIP đã được tải xuống.
            </div>
        `;

    }
    catch (error) {

        console.error(error);


        status.innerHTML = `
            <div class="alert alert-danger">
                ❌ Convert thất bại:
                ${error.message}
            </div>
        `;

    }
    finally {

        button.disabled = false;

        button.innerHTML =
            "🔄 Convert";

    }
}



/* =========================================
   JPG / PNG → PDF
========================================= */

async function convertImagesToPdf() {

    const input =
        document.getElementById(
            "imageConvertFiles"
        );


    const status =
        document.getElementById(
            "convertStatus"
        );


    const button =
        document.getElementById(
            "btnConvert"
        );


    if (
        !input.files ||
        input.files.length === 0
    ) {

        status.innerHTML = `
            <div class="alert alert-warning">
                Vui lòng chọn hình ảnh.
            </div>
        `;

        return;
    }


    try {

        button.disabled = true;

        button.innerHTML =
            "⏳ Đang convert...";


        const pdf =
            await PDFLib.PDFDocument.create();


        for (
            const file
            of input.files
        ) {

            const data =
                await file.arrayBuffer();


            let image;


            if (
                file.type ===
                "image/jpeg"
            ) {

                image =
                    await pdf.embedJpg(
                        data
                    );

            }

            else if (
                file.type ===
                "image/png"
            ) {

                image =
                    await pdf.embedPng(
                        data
                    );

            }

            else {

                continue;

            }


            const page =
                pdf.addPage([
                    image.width,
                    image.height
                ]);


            page.drawImage(
                image,
                {
                    x: 0,
                    y: 0,

                    width:
                        image.width,

                    height:
                        image.height
                }
            );

        }


        const bytes =
            await pdf.save();


        const blob =
            new Blob(
                [bytes],
                {
                    type:
                        "application/pdf"
                }
            );


        downloadBlob(
            blob,
            `LPsoft_Image_${getDateTimeString()}.pdf`
        );


        status.innerHTML = `
            <div class="alert alert-success">
                ✅ Chuyển ảnh → PDF thành công.
                <br>
                File PDF đã được tải xuống.
            </div>
        `;

    }
    catch (error) {

        console.error(error);


        status.innerHTML = `
            <div class="alert alert-danger">
                ❌ Convert thất bại:
                ${error.message}
            </div>
        `;

    }
    finally {

        button.disabled = false;

        button.innerHTML =
            "🔄 Convert";

    }
}



/* =========================================
   PDF → WORD
========================================= */

async function convertPdfToWord() {

    const input =
        document.getElementById(
            "pdfConvertFile"
        );


    const status =
        document.getElementById(
            "convertStatus"
        );


    const button =
        document.getElementById(
            "btnConvert"
        );


    if (
        !input.files ||
        input.files.length === 0
    ) {

        status.innerHTML = `
            <div class="alert alert-warning">
                Vui lòng chọn file PDF.
            </div>
        `;

        return;
    }


    try {

        button.disabled = true;

        button.innerHTML =
            "⏳ Đang chuyển PDF → Word...";


        const file =
            input.files[0];


        const data =
            await file.arrayBuffer();


        const pdf =
            await pdfjsLib.getDocument({
                data: data
            }).promise;


        let html = `
            <!DOCTYPE html>

            <html>

            <head>

                <meta charset="UTF-8">

                <style>

                    body {
                        font-family: Arial;
                        font-size: 12pt;
                    }

                    .page {
                        page-break-after: always;
                    }

                </style>

            </head>

            <body>
        `;


        for (
            let i = 1;
            i <= pdf.numPages;
            i++
        ) {

            const page =
                await pdf.getPage(i);


            const content =
                await page.getTextContent();


            html += `
                <div class="page">
            `;


            for (
                const item
                of content.items
            ) {

                const text =
                    item.str
                        .replace(
                            /&/g,
                            "&amp;"
                        )
                        .replace(
                            /</g,
                            "&lt;"
                        )
                        .replace(
                            />/g,
                            "&gt;"
                        );


                html +=
                    text + " ";

            }


            html += `
                </div>
            `;

        }


        html += `
            </body>
            </html>
        `;


        const blob =
            new Blob(
                [html],
                {
                    type:
                        "application/msword"
                }
            );


        const name =
            file.name.replace(
                /\.pdf$/i,
                ""
            );


        downloadBlob(
            blob,
            `${name}.doc`
        );


        status.innerHTML = `
            <div class="alert alert-success">
                ✅ PDF → Word thành công.
                <br>
                File Word đã được tải xuống.
            </div>
        `;

    }
    catch (error) {

        console.error(error);


        status.innerHTML = `
            <div class="alert alert-danger">
                ❌ Không thể chuyển PDF → Word.
                <br>
                ${error.message}
            </div>
        `;

    }
    finally {

        button.disabled = false;

        button.innerHTML =
            "🔄 Convert";

    }
}