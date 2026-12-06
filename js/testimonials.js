
        // Testimonial avatars: first and last name initials, with optional photo.
        document.querySelectorAll('.testimonial-avatar').forEach(avatar => {
            const name = avatar.parentElement.querySelector('h4').textContent.trim();
            const words = name.split(/\s+/).filter(Boolean);
            const initials = words.length > 1
                ? words[0][0] + words[words.length - 1][0]
                : (words[0] || '?').charAt(0);
            avatar.querySelector('.avatar-initials').textContent = initials.toUpperCase();
            const image = avatar.querySelector('img');
            const source = image.dataset.src.trim();
            image.addEventListener('load', () => { image.hidden = false; });
            image.addEventListener('error', () => { image.hidden = true; });
            if (source) image.src = source;
        });
    