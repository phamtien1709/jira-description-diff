function initializeDiffViewer() {
  const observer = new MutationObserver(mutations => {
    mutations.forEach(mutation => {
      if (mutation.addedNodes.length > 0) {
        addDiffButtons();
      }
    });
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  addDiffButtons();
}

function addDiffButtons() {
  const activityItems = document.querySelectorAll('[data-testid*="history-item"]');
  
  activityItems.forEach(activityItem => {
    const textContent = activityItem.textContent || '';
    if (!textContent.includes('updated the Description')) {
      return;
    }
    
    if (activityItem.querySelector('.description-diff-button')) {
      return;
    }
    
    const headerSection = activityItem.querySelector('div.css-10h0c2g, div[class*="css-"]');
    if (!headerSection) {
      return;
    }
    
    const timestampContainer = headerSection.querySelector('div.css-a01qur, div[class*="css-a01qur"]');
    const buttonContainer = timestampContainer || headerSection;
    
    if (buttonContainer.querySelector('.description-diff-button')) {
      return;
    }

    const diffButton = createDiffButton();
    buttonContainer.appendChild(diffButton);
  });
}

function createDiffButton() {
  const button = document.createElement('button');
  button.className = 'description-diff-button';
  button.textContent = 'View Changes';
  button.onclick = function handleClick(event) {
    event.stopPropagation();
    const activityItem = this.closest('[data-testid*="history-item"]');
    if (!activityItem) {
      alert('Could not find activity item');
      return;
    }
    
    showDescriptionDiff(activityItem);
  };
  return button;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeDiffViewer);
} else {
  initializeDiffViewer();
}

