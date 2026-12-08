function getDateTimeString() {

    const now =
        new Date();


    const date =
        now.getFullYear() +
        String(now.getMonth() + 1).padStart(2, "0") +
        String(now.getDate()).padStart(2, "0");


    const time =
        String(now.getHours()).padStart(2, "0") +
        String(now.getMinutes()).padStart(2, "0") +
        String(now.getSeconds()).padStart(2, "0");


    return `${date}_${time}`;
}



function downloadBlob(
    blob,
    fileName
) {

    const url =
        URL.createObjectURL(blob);


    const a =
        document.createElement("a");


    a.href = url;

    a.download = fileName;


    document.body.appendChild(a);

    a.click();

    document.body.removeChild(a);


    setTimeout(() => {

        URL.revokeObjectURL(url);

    }, 1000);
}



/* =========================================
   GỘP PDF
========================================= */

async function mergePDF() {

    const input =
        document.getElementById(
            "mergeFiles"
        );


    const status =
        document.getElementById(
            "mergeStatus"
        );


    const button =
        document.getElementById(
            "btnMergePdf"
        );


    if (
        !input.files ||
        input.files.length < 2
    ) {

        status.innerHTML = `
            <div class="alert alert-warning">
                Vui lòng chọn ít nhất 2 file PDF.
            </div>
        `;

        return;
    }


    try {

        button.disabled = true;

        button.innerHTML =
            "⏳ Đang gộp...";


        const mergedPdf =
            await PDFLib.PDFDocument.create();


        for (
            const file
            of input.files
        ) {

            const data =
                await file.arrayBuffer();


            const pdf =
                await PDFLib.PDFDocument.load(
                    data
                );


            const pages =
                await mergedPdf.copyPages(
                    pdf,
                    pdf.getPageIndices()
                );


            pages.forEach(page => {

                mergedPdf.addPage(page);

            });

        }


        const bytes =
            await mergedPdf.save();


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
            `GopPDF_${getDateTimeString()}.pdf`
        );


        status.innerHTML = `
            <div class="alert alert-success">
                ✅ Gộp PDF thành công.
                File đã được tải xuống.
            </div>
        `;

    }
    catch (error) {

        console.error(error);


        status.innerHTML = `
            <div class="alert alert-danger">
                ❌ Lỗi gộp PDF:
                ${error.message}
            </div>
        `;

    }
    finally {

        button.disabled = false;

        button.innerHTML =
            "📑 Gộp PDF";

    }
}



/* =========================================
   TÁCH PDF
========================================= */

async function splitPDF() {

    const input =
        document.getElementById("splitFile");

    const status =
        document.getElementById("splitStatus");

    const button =
        document.getElementById("btnSplitPdf");


    // Kiểm tra file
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
            "⏳ Đang tách PDF...";


        const file =
            input.files[0];


        const data =
            await file.arrayBuffer();


        // Đọc PDF
        const sourcePdf =
            await PDFLib.PDFDocument.load(
                data
            );


        // Tổng số trang
        const totalPages =
            sourcePdf.getPageCount();


        status.innerHTML = `
            <div class="alert alert-info">
                Đang tách ${totalPages} trang...
            </div>
        `;


        // Tạo ZIP
        const zip =
            new JSZip();


        // Tách từng trang
        for (
            let i = 0;
            i < totalPages;
            i++
        ) {

            /*
             * Tạo PDF mới
             * cho từng trang
             */
            const newPdf =
                await PDFLib.PDFDocument.create();


            /*
             * Copy trang hiện tại
             */
            const pages =
                await newPdf.copyPages(
                    sourcePdf,
                    [i]
                );


            newPdf.addPage(
                pages[0]
            );


            /*
             * Lưu PDF
             */
            const pdfBytes =
                await newPdf.save();


            /*
             * Tên file:
             *
             * 1.pdf
             * 2.pdf
             * 3.pdf
             * ...
             */
            zip.file(
                `${i + 1}.pdf`,
                pdfBytes
            );


            /*
             * Cập nhật tiến trình
             */
            status.innerHTML = `
                <div class="alert alert-info">
                    Đang tách:
                    ${i + 1}/${totalPages}
                </div>
            `;
        }


        /*
         * Tạo ZIP
         */
        status.innerHTML = `
            <div class="alert alert-info">
                ⏳ Đang tạo file ZIP...
            </div>
        `;


        const zipBlob =
            await zip.generateAsync({
                type: "blob"
            });


        /*
         * Tên ZIP
         */
        const originalName =
            file.name.replace(
                /\.pdf$/i,
                ""
            );


        const zipName =
            `${originalName}_TachPDF.zip`;


        /*
         * Tải xuống
         */
        downloadBlob(
            zipBlob,
            zipName
        );


        status.innerHTML = `
            <div class="alert alert-success">

                ✅ Tách PDF thành công.

                <br><br>

                File PDF có:

                <strong>
                    ${totalPages}
                </strong>

                trang.

                <br>

                Đã tạo:

                <strong>
                    1.pdf → ${totalPages}.pdf
                </strong>

                <br><br>

                📦 File ZIP đã được tải xuống.

            </div>
        `;

    }
    catch (error) {

        console.error(error);


        status.innerHTML = `
            <div class="alert alert-danger">

                ❌ Tách PDF thất bại.

                <br>

                ${error.message}

            </div>
        `;

    }
    finally {

        button.disabled = false;

        button.innerHTML =
            "✂️ Tách tất cả trang";

    }
}