// Capture the invitation at the real responsive breakpoint inside the isolated frame.
export async function captureNativePreview(page, path, viewport) {
  const iframe = page.locator("#example");
  const style = await iframe.getAttribute("style");
  const frame = page.frameLocator("#example");
  try {
    await iframe.evaluate((el,size) => {
      Object.assign(el.style,{
        position:"fixed", zIndex:"1000", left:"12px", top:"12px",
        width:Math.min(size.width-24,1100)+"px", height:Math.min(size.height-24,820)+"px",
      });
    }, viewport);
    await frame.locator("body").evaluate(async () => {
      // Lazy guest photos must be decoded before capture, even if they are below the fold.
      const images = [...document.querySelectorAll("img[src^='data:image/jpeg']")];
      images.forEach(img => { img.loading = "eager"; });
      await Promise.all(images.map(img => img.decode()));
      await document.fonts.ready;
    });
    await iframe.screenshot({path});
  } finally {
    await iframe.evaluate((el,original) => {
      if (original === null) el.removeAttribute("style");
      else el.setAttribute("style",original);
    },style);
  }
}
