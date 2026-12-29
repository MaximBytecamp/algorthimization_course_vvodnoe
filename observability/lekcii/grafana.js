// Rectangles use percentages of the original image, in reading order.
document.querySelectorAll('figure[data-marks]').forEach(figure => {
  const img = figure.querySelector('img');
  const [width, height] = figure.dataset.size.split(' ').map(Number);
  const [left, top, right, bottom] = (figure.dataset.crop || '0 0 100 100').split(' ').map(Number);
  const outer = document.createElement('span');
  outer.className = 'gf-window';
  outer.style.aspectRatio = width * (right-left) / (height * (bottom-top));
  const screen = document.createElement('span');
  screen.className = 'gf-screen';
  screen.style.setProperty('--native', width + 'px');
  img.replaceWith(outer);
  outer.append(screen);
  screen.append(img);
  outer.style.setProperty('--scale', 10000/(right-left) + '%');
  outer.style.setProperty('--x', -100*left/(right-left) + '%');
  outer.style.setProperty('--y', -100*top/(bottom-top) + '%');
  const marks = figure.dataset.marks.split(',');
  marks.forEach((rect, i) => {
    const [x,y,r,b] = rect.split(' ').map(Number);
    const mark = document.createElement('span');
    mark.className = 'gf-mark';
    mark.setAttribute('aria-hidden', 'true');
    Object.assign(mark.style, {left:x+'%',top:y+'%',width:(r-x)+'%',height:(b-y)+'%'});
    if (marks.length > 1 && figure.hasAttribute('data-order')) {
      mark.dataset.n = i+1;
      if (x-left < (right-left)*0.08) mark.classList.add('gf-after');
    }
    screen.append(mark);
  });
});
