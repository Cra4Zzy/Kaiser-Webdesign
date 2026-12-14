for (const group of document.querySelectorAll('.kw-home .home-switch')) {
  const block = group.parentElement;
  const panels = block.querySelectorAll('.principle-copy > div, .app-images > img');
  const buttons = group.querySelectorAll('button');
  buttons.forEach((button, selected) => {
    button.addEventListener('click', () => {
      block.dataset.choice = selected;
      panels.forEach((panel, i) => { panel.hidden = i !== selected; });
      buttons.forEach((item, i) => item.setAttribute('aria-pressed', String(i === selected)));
    });
  });
}
