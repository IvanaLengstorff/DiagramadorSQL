document.addEventListener('DOMContentLoaded', () => {
    const editor = document.getElementById('sql-editor');
    const lineNums = document.getElementById('line-nums');
    const cursorPos = document.getElementById('cursor-pos');
    const charCount = document.getElementById('char-count');

    // function updateLines() {
    //     const lines = editor.value.split('\n').length;
    //     lineNums.innerText = Array.from({
    //         length: lines
    //     }, (_, i) => i + 1).join('\n');
    // }

    function updateLines() {
        const lines = editor.value.split('\n').length;
        lineNums.innerText = Array.from({
            length: lines
        }, (_, i) => i + 1).join('\n');
        lineNums.scrollTop = editor.scrollTop; // sincroniza visual
    }


    function updateCursor() {
        const pos = editor.selectionStart;
        const beforeCursor = editor.value.substr(0, pos);
        const lines = beforeCursor.split('\n');
        const currentLineNumber = lines.length;
        const currentCol = lines[lines.length - 1].length + 1;

        // Obtener el contenido completo de la línea actual
        const allLines = editor.value.split('\n');
        const currentLineText = allLines[currentLineNumber - 1] || '';
        const currentLineLength = currentLineText.length;

        // Actualizar etiquetas
        cursorPos.innerText = `Línea ${currentLineNumber}, Col ${currentCol}`;
        charCount.innerText = `${currentLineLength} caracteres`;

        lineNums.scrollTop = editor.scrollTop;
    }


    // function updateCursor() {
    //     const pos = editor.selectionStart;
    //     const lines = editor.value.substr(0, pos).split('\n');
    //     const row = lines.length;
    //     const col = lines[lines.length - 1].length + 1;
    //     cursorPos.innerText = `Línea ${row}, Col ${col}`;
    //     charCount.innerText = `${editor.value.length} caracteres`;
    // }

    function toggleComment() {
        const start = editor.selectionStart;
        const end = editor.selectionEnd;
        const lines = editor.value.substring(start, end).split('\n');
        const allCommented = lines.every(l => l.trimStart().startsWith('--'));
        const newLines = lines.map(l => allCommented ? l.replace(/^\s*-- ?/, '') : '-- ' + l);
        const before = editor.value.substring(0, start);
        const after = editor.value.substring(end);
        editor.value = before + newLines.join('\n') + after;
        updateLines();
        updateCursor();
    }

    function duplicateLine() {
        const pos = editor.selectionStart;
        const text = editor.value;
        const start = text.lastIndexOf('\n', pos - 1) + 1;
        const end = text.indexOf('\n', pos);
        const lineEnd = end === -1 ? text.length : end;
        const line = text.slice(start, lineEnd);
        editor.value = text.slice(0, lineEnd) + '\n' + line + text.slice(lineEnd);
        editor.setSelectionRange(pos + line.length + 1, pos + line.length + 1);
        updateLines();
    }

    function indent(shift) {
        const start = editor.selectionStart;
        const end = editor.selectionEnd;
        const text = editor.value;
        const lineStart = text.lastIndexOf('\n', start - 1) + 1;
        const lineEnd = text.indexOf('\n', end);
        const actualEnd = lineEnd === -1 ? text.length : lineEnd;
        const selected = text.slice(lineStart, actualEnd);
        const lines = selected.split('\n');
        const newLines = lines.map(l => shift ? l.replace(/^  /, '') : '  ' + l);
        const before = text.slice(0, lineStart);
        const after = text.slice(actualEnd);
        editor.value = before + newLines.join('\n') + after;
        editor.setSelectionRange(start + (shift ? -2 : 2), end + (shift ? -2 : 2) * newLines.length);
        updateLines();
    }

    // editor.addEventListener('input', () => {
    //     updateLines();
    //     updateCursor();
    // });
    editor.addEventListener('click', updateCursor);
    editor.addEventListener('keyup', updateCursor);

    editor.addEventListener('scroll', () => {
        lineNums.scrollTop = editor.scrollTop;
    });

    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'Enter') {
            e.preventDefault();
            alert('Ejecutar SQL');
        }
        if (e.ctrlKey && e.key === 'l') {
            e.preventDefault();
            editor.value = '';
            updateLines();
            updateCursor();
        }
        if (e.ctrlKey && e.key === '/') {
            e.preventDefault();
            toggleComment();
        }
        if (e.ctrlKey && e.key === 'd') {
            e.preventDefault();
            duplicateLine();
        }
        if (e.key === 'Tab') {
            e.preventDefault();
            indent(e.shiftKey);
        }
    });


    // Inicial
    editor.value = '';


    editor.addEventListener('input', () => {
        updateLines();
        updateCursor();
        editor.scrollTop = editor.scrollHeight;
    });

});
