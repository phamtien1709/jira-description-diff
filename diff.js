function showDescriptionDiff(activityItem) {
  try {
    if (!activityItem) {
      alert('Could not find activity item containing description');
      return;
    }

    const descriptionSpans = activityItem.querySelectorAll('span._1reo1wug');
    const descriptionBlocks = Array.from(descriptionSpans).filter(span => {
      const text = (span.textContent || '').trim();
      return text.length > 100 && !text.includes('updated the Description');
    });

    if (descriptionBlocks.length < 2) {
      const descriptionDivs = activityItem.querySelectorAll('div._syazi7uo span._1reo1wug');
      const filteredDivs = Array.from(descriptionDivs).filter(span => {
        const text = (span.textContent || '').trim();
        return text.length > 100 && !text.includes('updated the Description');
      });
      
      if (filteredDivs.length >= 2) {
        const previousDescription = filteredDivs[0].textContent.trim();
        const currentDescription = filteredDivs[filteredDivs.length - 1].textContent.trim();
        const diffHtml = createDiffHtml(previousDescription, currentDescription);
        displayDiffModal(diffHtml);
        return;
      }
      
      alert('Could not find enough description blocks to compare');
      return;
    }

    const previousDescription = descriptionBlocks[0].textContent.trim();
    const currentDescription = descriptionBlocks[descriptionBlocks.length - 1].textContent.trim();
    const diffHtml = createDiffHtml(previousDescription, currentDescription);
    displayDiffModal(diffHtml);
  } catch (error) {
    console.error('Error displaying diff:', error);
    alert('An error occurred while comparing descriptions');
  }
}

function createDiffHtml(oldText, newText) {
  if (typeof Diff === 'undefined') {
    console.error('Diff library not loaded');
    return '<p>Error: Diff library not loaded</p>';
  }

  const diff = Diff.diffLines(oldText || '', newText || '');
  let leftHtml = '';
  let rightHtml = '';
  let leftLineNum = 1;
  let rightLineNum = 1;

  diff.forEach(part => {
    const lines = part.value.split('\n');
    if (lines[lines.length - 1] === '') {
      lines.pop();
    }

    if (part.added) {
      lines.forEach(line => {
        rightHtml += `<div class="diff-added" data-line="${rightLineNum++}">${escapeHtml(line)}</div>`;
      });
    } else if (part.removed) {
      lines.forEach(line => {
        leftHtml += `<div class="diff-removed" data-line="${leftLineNum++}">${escapeHtml(line)}</div>`;
      });
    } else {
      lines.forEach(line => {
        leftHtml += `<div class="diff-unchanged" data-line="${leftLineNum++}">${escapeHtml(line)}</div>`;
        rightHtml += `<div class="diff-unchanged" data-line="${rightLineNum++}">${escapeHtml(line)}</div>`;
      });
    }
  });

  let html = '<div class="diff-viewer">';
  html += '<div class="diff-side-by-side">';
  html += '<div class="diff-left"><h4>Previous Description</h4><div class="diff-content">' + leftHtml + '</div></div>';
  html += '<div class="diff-right"><h4>Current Description</h4><div class="diff-content">' + rightHtml + '</div></div>';
  html += '</div></div>';

  return html;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function displayDiffModal(diffHtml) {
  const modal = document.createElement('div');
  modal.className = 'description-diff-modal';
  modal.innerHTML = `
    <div class="diff-modal-content">
      <div class="diff-modal-header">
        <h3>Changes in Description</h3>
        <button class="diff-modal-close">&times;</button>
      </div>
      <div class="diff-modal-body">
        <div class="diff-container">${diffHtml}</div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  modal.querySelector('.diff-modal-close').onclick = () => {
    document.body.removeChild(modal);
  };

  modal.onclick = event => {
    if (event.target === modal) {
      document.body.removeChild(modal);
    }
  };
}

