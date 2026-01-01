document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('content-form');
    const feedback = document.getElementById('feedback');

    // 1. Fetch existing content and populate the form
    fetch('/api/content')
        .then(response => response.json())
        .then(content => {
            document.getElementById('page-title').value = content['page-title'] || '';
            document.getElementById('hero-h1').value = content['hero-h1'] || '';
            document.getElementById('hero-p').value = content['hero-p'] || '';
            document.getElementById('hero-image').value = content['hero-image'] || '';
            document.getElementById('spec-h2').value = content['spec-h2'] || '';
            document.getElementById('spec-p').value = content['spec-p'] || '';
            document.getElementById('pres-h2').value = content['pres-h2'] || '';
            document.getElementById('pres-p').value = content['pres-p'] || '';
        })
        .catch(error => {
            console.error('Error loading content:', error);
            feedback.textContent = 'Erro ao carregar o conteúdo. Tente recarregar a página.';
            feedback.className = 'mt-4 text-center text-red-600';
        });

    // 2. Handle form submission
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        feedback.textContent = 'Salvando...';
        feedback.className = 'mt-4 text-center text-blue-600';

        const formData = new FormData(form);
        const content = {};
        for (const [key, value] of formData.entries()) {
            // map form names to the names expected by the server api
            const new_key = key.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`);
            content[new_key] = value;
        }

        fetch('/api/save', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ content }),
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                feedback.textContent = 'Alterações salvas com sucesso!';
                feedback.className = 'mt-4 text-center text-green-600';
            } else {
                throw new Error(data.message || 'Unknown error');
            }
        })
        .catch(error => {
            console.error('Error saving content:', error);
            feedback.textContent = `Erro ao salvar: ${error.message}`;
            feedback.className = 'mt-4 text-center text-red-600';
        });
    });
});