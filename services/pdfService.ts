// This tells TypeScript that pdfjsLib is a global variable provided by the pdf.js script in index.html
declare const pdfjsLib: any;

// A function to initialize the worker source lazily.
// This prevents a ReferenceError if the pdf.js script hasn't loaded when this module is first evaluated.
function initializePdfWorker() {
    // Check if pdfjsLib is available and if the worker is not already set.
    if (typeof pdfjsLib !== 'undefined' && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js';
    }
}

export async function extractTextFromPDF(file: File): Promise<string> {
  initializePdfWorker(); // Ensure worker is configured before use
  const fileReader = new FileReader();

  return new Promise((resolve, reject) => {
    fileReader.onload = async function() {
      const typedarray = new Uint8Array(this.result as ArrayBuffer);
      try {
        const pdf = await pdfjsLib.getDocument(typedarray).promise;
        let fullText = '';

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          fullText += textContent.items.map((item: any) => item.str).join(' ') + '\n';
        }
        resolve(fullText);
      } catch (error) {
        reject(error);
      }
    };
    fileReader.onerror = reject;
    fileReader.readAsArrayBuffer(file);
  });
}

export async function generatePdfPreview(file: File): Promise<string> {
    initializePdfWorker(); // Ensure worker is configured before use
    const fileReader = new FileReader();
  
    return new Promise((resolve, reject) => {
      fileReader.onload = async function() {
        const typedarray = new Uint8Array(this.result as ArrayBuffer);
        try {
          const pdf = await pdfjsLib.getDocument(typedarray).promise;
          const page = await pdf.getPage(1); // Get the first page
  
          const viewport = page.getViewport({ scale: 1.5 });
          // Create a canvas element that is not attached to the DOM
          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');

          if (!context) {
            throw new Error('Could not get canvas context');
          }

          canvas.height = viewport.height;
          canvas.width = viewport.width;
  
          const renderContext = {
            canvasContext: context,
            viewport: viewport
          };
          await page.render(renderContext).promise;
          
          resolve(canvas.toDataURL()); // Return the image data URL
        } catch (error) {
          reject(error);
        }
      };
      fileReader.onerror = reject;
      fileReader.readAsArrayBuffer(file);
    });
  }