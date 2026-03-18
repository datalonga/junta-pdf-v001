const { PDFDocument } = PDFLib;

let selectedFiles = [];

const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const fileListContainer = document.getElementById('file-list-container');
const fileList = document.getElementById('file-list');
const fileCount = document.getElementById('file-count');
const emptyState = document.getElementById('empty-state');
const mergeBtn = document.getElementById('merge-btn');
const clearBtn = document.getElementById('clear-btn');
const actionContainer = document.getElementById('action-container');
const successContainer = document.getElementById('success-container');
const downloadLink = document.getElementById('download-link');
const resetBtn = document.getElementById('reset-btn');

// Event Listeners
dropZone.addEventListener('click', () => fileInput.click());

dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drop-zone--over');
});

['dragleave', 'dragend'].forEach(type => {
    dropZone.addEventListener(type, () => {
        dropZone.classList.remove('drop-zone--over');
    });
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drop-zone--over');
    handleFiles(e.dataTransfer.files);
});

fileInput.addEventListener('change', (e) => {
    handleFiles(e.target.files);
});

clearBtn.addEventListener('click', () => {
    selectedFiles = [];
    updateUI();
});

resetBtn.addEventListener('click', () => {
    successContainer.classList.add('hidden');
    actionContainer.classList.remove('hidden');
    updateUI();
});

mergeBtn.addEventListener('click', mergePdfs);

function handleFiles(files) {
    const newFiles = Array.from(files).filter(file => file.type === 'application/pdf');
    
    newFiles.forEach(file => {
        selectedFiles.push({
            id: Math.random().toString(36).substring(7),
            file: file
        });
    });
    
    successContainer.classList.add('hidden');
    actionContainer.classList.remove('hidden');
    updateUI();
}

function removeFile(id) {
    selectedFiles = selectedFiles.filter(f => f.id !== id);
    updateUI();
}

function updateUI() {
    fileList.innerHTML = '';
    
    if (selectedFiles.length > 0) {
        fileListContainer.classList.remove('hidden');
        emptyState.classList.add('hidden');
        fileCount.textContent = selectedFiles.length;
        
        selectedFiles.forEach((fileObj, index) => {
            const item = document.createElement('div');
            item.className = 'file-list-item p-4 flex items-center gap-4 group hover:bg-gray-50/80 transition-colors';
            item.innerHTML = `
                <div class="w-8 h-8 flex items-center justify-center bg-gray-100 text-gray-400 rounded-lg text-xs font-bold">
                    ${index + 1}
                </div>
                <div class="flex-1 min-w-0">
                    <p class="font-medium text-gray-900 truncate">${fileObj.file.name}</p>
                    <p class="text-xs text-gray-400">${(fileObj.file.size / (1024 * 1024)).toFixed(2)} MB</p>
                </div>
                <button onclick="removeFile('${fileObj.id}')" class="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all">
                    <i class="lucide-x w-[18px] h-[18px]"></i>
                </button>
            `;
            fileList.appendChild(item);
        });
        
        if (selectedFiles.length >= 2) {
            mergeBtn.disabled = false;
            mergeBtn.className = 'w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-all bg-emerald-600 text-white shadow-lg shadow-emerald-200 hover:bg-emerald-700 hover:-translate-y-0.5 active:translate-y-0';
        } else {
            mergeBtn.disabled = true;
            mergeBtn.className = 'w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-all bg-gray-200 text-gray-400 cursor-not-allowed';
        }
    } else {
        fileListContainer.classList.add('hidden');
        emptyState.classList.remove('hidden');
    }
}

async function mergePdfs() {
    if (selectedFiles.length < 2) return;
    
    mergeBtn.disabled = true;
    mergeBtn.innerHTML = '<i class="lucide-loader-2 w-5 h-5 animate-spin"></i> Unindo arquivos...';
    
    try {
        const mergedPdf = await PDFDocument.create();
        
        for (const fileObj of selectedFiles) {
            const fileBytes = await fileObj.file.arrayBuffer();
            const pdf = await PDFDocument.load(fileBytes);
            const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
            copiedPages.forEach((page) => mergedPdf.addPage(page));
        }
        
        const mergedPdfBytes = await mergedPdf.save();
        const blob = new Blob([mergedPdfBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        
        downloadLink.href = url;
        actionContainer.classList.add('hidden');
        successContainer.classList.remove('hidden');
    } catch (error) {
        console.error('Error merging PDFs:', error);
        alert('Ocorreu um erro ao unir os PDFs. Verifique se os arquivos não estão protegidos por senha.');
    } finally {
        mergeBtn.innerHTML = 'Unir PDFs <i class="lucide-arrow-right w-5 h-5"></i>';
        mergeBtn.disabled = false;
    }
}

// Global function for remove button
window.removeFile = removeFile;
