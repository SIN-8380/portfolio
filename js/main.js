
        document.addEventListener('DOMContentLoaded', () => {
            const website = document.getElementById('website-container');
            const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
            const updateWebsiteCenter = () => document.documentElement.style.setProperty('--website-center', `${website.clientWidth / 2}px`);
            updateWebsiteCenter();
            if (typeof ResizeObserver !== "undefined") new ResizeObserver(updateWebsiteCenter).observe(website); else window.addEventListener("resize", updateWebsiteCenter);
            // Theme Manager
            const themeToggle = document.getElementById('themeToggle');
            const html = document.documentElement;
            const iconDark = document.querySelector('.theme-icon-dark');
            const iconLight = document.querySelector('.theme-icon-light');

            let savedTheme = null; try { savedTheme = localStorage.getItem('theme'); } catch (_) {}
            if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                html.classList.add('dark');
                iconDark.classList.add('hidden');
                iconLight.classList.remove('hidden');
            }

            let themeTransitionRunning = false;
            themeToggle.addEventListener('click', async () => {
                if (themeTransitionRunning) return;
                const nextDark = !html.classList.contains('dark');
                const applyTheme = () => {
                    html.classList.toggle('dark', nextDark);
                    try { localStorage.setItem('theme', nextDark ? 'dark' : 'light'); } catch (_) {}
                    iconDark.classList.toggle('hidden', nextDark);
                    iconLight.classList.toggle('hidden', !nextDark);
                };
                if (reducedMotion.matches || typeof document.startViewTransition !== 'function') {
                    applyTheme();
                    return;
                }
                const rect = themeToggle.getBoundingClientRect();
                const x = rect.left + rect.width / 2;
                const y = rect.top + rect.height / 2;
                const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
                themeTransitionRunning = true;
                html.classList.add('theme-reveal-active');
                let transition;
                try {
                    transition = document.startViewTransition(applyTheme);
                    await transition.ready;
                    const reveal = html.animate({
                        clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius + 2}px at ${x}px ${y}px)`]
                    }, {
                        duration: 520,
                        easing: 'cubic-bezier(.22,.61,.36,1)',
                        fill: 'both',
                        pseudoElement: '::view-transition-new(root)'
                    });
                    await reveal.finished;
                    await transition.finished;
                } catch (_) {
                    if (transition) {
                        transition.skipTransition();
                        try { await transition.finished; } catch (_) {}
                    }
                    applyTheme();
                } finally {
                    html.classList.remove('theme-reveal-active');
                    themeTransitionRunning = false;
                }
            });

            // Skill Detailed Knowledge Database
            const skillDataMap = {
                html: {
                    title: "HTML5",
                    category: "Frontend Development",
                    icon: "lni-html5",
                    desc: "Using HTML to build structured and accessible web pages with a focus on clear organization and maintainable markup.",
                    features: [
                        "Semantic HTML Structure",
                        "Forms & Input Elements",
                        "Basic Web Accessibility",
                        "Responsive Page Structure"
                    ]
                },

                css: {
                    title: "CSS3 & Styling",
                    category: "Frontend Styling",
                    icon: "lni-css3",
                    desc: "Using CSS to create clean and responsive interfaces, with experience in Flexbox, CSS Grid, Tailwind CSS, and basic animations.",
                    features: [
                        "Flexbox & CSS Grid",
                        "Tailwind CSS",
                        "Responsive Layouts",
                        "CSS Animations & Transitions"
                    ]
                },

                js: {
                    title: "JavaScript",
                    category: "Programming",
                    icon: "lni-javascript",
                    desc: "Using JavaScript to add functionality and interaction to web applications, including DOM manipulation, events, and browser storage.",
                    features: [
                        "DOM Manipulation",
                        "Event Handling",
                        "Fetch API & Async Operations",
                        "LocalStorage"
                    ]
                },

                react: {
                    title: "React & Vue",
                    category: "Frontend Frameworks",
                    icon: "lni-react",
                    desc: "Learning and building component-based interfaces with modern frontend frameworks and development tools.",
                    features: [
                        "React Components",
                        "Vue 3 Basics",
                        "Props & State",
                        "Vite Development"
                    ]
                },

                node: {
                    title: "Node.js & Express",
                    category: "Backend Development",
                    icon: "lni-nodejs",
                    desc: "Exploring server-side JavaScript and backend development through APIs, routing, and application integration.",
                    features: [
                        "Node.js Fundamentals",
                        "Express Routing",
                        "REST API Basics",
                        "Frontend & Backend Integration"
                    ]
                },

                python: {
                    title: "Python & AI / Machine Learning",
                    category: "AI, ML & Scripting",
                    icon: "lni-python",
                    desc: "Using Python for programming, data processing, and exploring AI and machine learning concepts through projects.",
                    features: [
                        "Python Programming",
                        "Scikit-Learn",
                        "Data Processing",
                        "AI & API Integration"
                    ]
                },

                csharp: {
                    title: "C# & Game Development",
                    category: "Game Development",
                    icon: "lni-code",
                    desc: "Using C# and Unity to explore 2D game development, gameplay logic, and object-oriented programming.",
                    features: [
                        "Unity 2D Development",
                        "C# Programming",
                        "Object-Oriented Programming",
                        "Game Logic & State Management"
                    ]
                },

                mysql: {
                    title: "MySQL & Databases",
                    category: "Database",
                    icon: "lni-database",
                    desc: "Learning relational database concepts and using MySQL to organize, query, and manage application data.",
                    features: [
                        "Database Design",
                        "SQL Queries",
                        "CRUD Operations",
                        "Table Relationships"
                    ]
                },

                figma: {
                    title: "Figma & UI/UX Design",
                    category: "Design & Prototyping",
                    icon: "lni-figma",
                    desc: "Using Figma to explore interface design, layouts, wireframes, and prototypes with a focus on simple and usable experiences.",
                    features: [
                        "Wireframes & Mockups",
                        "UI Layout Design",
                        "Auto Layout",
                        "Interactive Prototypes"
                    ]
                }
            };

            // Skill Click Interaction Manager
            const skillButtons = document.querySelectorAll('.skill-btn');
            const drawer = document.getElementById('skillDetailsDrawer');
            const closeDrawerBtn = document.getElementById('closeSkillDrawer');

            const drawerIconBox = document.getElementById('drawerIconBox');
            const drawerIcon = document.getElementById('drawerIcon');
            const drawerTitle = document.getElementById('drawerTitle');
            const drawerCategory = document.getElementById('drawerCategory');
            const drawerDesc = document.getElementById('drawerDesc');
            const drawerFeatures = document.getElementById('drawerFeatures');

            let activeSkillKey = null;
            let drawerCloseTimer;
            let drawerContentAnimation;
            const drawerContent = document.getElementById('drawerContent');

            skillButtons.forEach(btn => {
                btn.addEventListener('click', () => {
                    const skillKey = btn.dataset.skill;
                    const data = skillDataMap[skillKey];

                    if (!data) return;

                    if (activeSkillKey === skillKey) {
                        closeSkillViewer();
                        return;
                    }

                    const switching = activeSkillKey !== null && drawer.closest('#skillNetwork') !== null && !drawer.classList.contains('hidden');
                    clearTimeout(drawerCloseTimer);
                    if (drawerContentAnimation) drawerContentAnimation.cancel();
                    activeSkillKey = skillKey;

                    skillButtons.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');

                    drawerIcon.className = `lni ${data.icon}`;
                    drawerTitle.textContent = data.title;
                    drawerCategory.textContent = data.category;
                    drawerDesc.textContent = data.desc;

                    drawerFeatures.innerHTML = '';
                    data.features.forEach(feat => {
                        const li = document.createElement('li');
                        li.className = 'flex items-center gap-1.5';
                        li.innerHTML = `<i class="lni lni-checkmark text-[0.6rem] text-emerald-500"></i> <span>${feat}</span>`;
                        drawerFeatures.appendChild(li);
                    });

                    drawer.classList.remove('hidden');
                    if (reducedMotion.matches) {
                        drawer.classList.remove('opacity-0', 'translate-y-2');
                    } else {
                        // Commit the initial hidden style before revealing the glass surface.
                        if (!switching) void drawer.offsetWidth;
                        drawer.classList.remove('opacity-0', 'translate-y-2');
                        if (switching && drawerContent && typeof drawerContent.animate === 'function') {
                            drawerContentAnimation = drawerContent.animate([
                                {opacity: 0, transform: 'translateY(5px)'},
                                {opacity: 1, transform: 'translateY(0)'}
                            ], {duration: 210, easing: 'cubic-bezier(.22,.61,.36,1)'});
                        }
                    }
                });
            });

            function closeSkillViewer() {
                if (drawerContentAnimation) drawerContentAnimation.cancel();
                activeSkillKey = null;
                skillButtons.forEach(b => b.classList.remove('active'));
                drawer.classList.add('opacity-0', 'translate-y-2');
                clearTimeout(drawerCloseTimer);
                if (reducedMotion.matches) drawer.classList.add('hidden');
                else drawerCloseTimer = setTimeout(() => {
                    drawer.classList.add('hidden');
                }, 300);
            }

            closeDrawerBtn.addEventListener('click', closeSkillViewer);

            // Status Config Mapping
            const statusConfig = {
                live: {
                    icon: '<i class="lni lni-checkmark-circle text-emerald-500 text-xs"></i>',
                    defaultText: 'Live'
                },
                dev: {
                    icon: '<i class="lni lni-cogs text-amber-500 text-xs"></i>',
                    defaultText: 'In Development'
                },
                archived: {
                    icon: '<i class="lni lni-archive text-gray-400 text-xs"></i>',
                    defaultText: 'Archived'
                },
                private: {
                    icon: '<i class="lni lni-lock text-rose-500 text-xs"></i>',
                    defaultText: 'Private'
                },
                soon: {
                    icon: '<i class="lni lni-time text-sky-400 text-xs"></i>',
                    defaultText: 'Coming Soon'
                }
            };

            // Mobile & Desktop Tooltip Controller for ALL Projects (Active & Inactive)
            const hoverTooltip = document.getElementById('hoverTooltip');
            const tooltipIcon = document.getElementById('tooltipIcon');
            const tooltipText = document.getElementById('tooltipText');

            let touchTimer = null;
            let isLongPressing = false;

            document.querySelectorAll('.nav-item').forEach(navItem => {
                const tooltip = navItem.querySelector('.nav-tooltip');
                if (!tooltip) return;

                navItem.addEventListener('touchstart', (e) => {
                    isLongPressing = false;
                    touchTimer = setTimeout(() => {
                        isLongPressing = true;
                        tooltip.classList.add('mobile-active');
                        if (navigator.vibrate) navigator.vibrate(30);
                    }, 300);
                }, { passive: true });

                navItem.addEventListener('touchend', (e) => {
                    clearTimeout(touchTimer);
                    if (isLongPressing) {
                        e.preventDefault();
                        tooltip.classList.remove('mobile-active');
                    }
                });

                navItem.addEventListener('touchmove', () => {
                    clearTimeout(touchTimer);
                    tooltip.classList.remove('mobile-active');
                }, { passive: true });
            });

            document.querySelectorAll('.project-card').forEach(card => {

                // Helper to populate status tooltip for any project card
                function setupCardTooltip() {
                    const statusType = card.dataset.statusType || (card.dataset.available === "true" ? 'live' : 'private');
                    const customLabel = card.dataset.statusLabel;
                    const config = statusConfig[statusType] || (card.dataset.available === "true" ? statusConfig.live : statusConfig.private);

                    tooltipIcon.innerHTML = config.icon;
                    tooltipText.textContent = customLabel || config.defaultText;
                }

                card.addEventListener('touchstart', (e) => {
                    isLongPressing = false;
                    const touch = e.touches[0];

                    touchTimer = setTimeout(() => {
                        isLongPressing = true;
                        setupCardTooltip();

                        hoverTooltip.style.left = `${touch.clientX}px`;
                        hoverTooltip.style.top = `${touch.clientY - 40}px`;
                        hoverTooltip.classList.remove('hidden');

                        if (navigator.vibrate) navigator.vibrate(30);
                    }, 300);
                }, { passive: true });

                card.addEventListener('touchend', (e) => {
                    clearTimeout(touchTimer);
                    if (isLongPressing) {
                        e.preventDefault();
                        e.stopPropagation();
                        hoverTooltip.classList.add('hidden');
                    }
                });

                card.addEventListener('touchmove', () => {
                    clearTimeout(touchTimer);
                    hoverTooltip.classList.add('hidden');
                }, { passive: true });

                card.addEventListener('mousemove', (e) => {
                    if (window.matchMedia('(hover: hover)').matches) {
                        hoverTooltip.style.left = `${e.clientX + 14}px`;
                        hoverTooltip.style.top = `${e.clientY + 14}px`;
                    }
                });

                card.addEventListener('mouseenter', () => {
                    if (window.matchMedia('(hover: hover)').matches) {
                        setupCardTooltip();
                        hoverTooltip.classList.remove('hidden');
                    }
                });

                card.addEventListener('mouseleave', () => {
                    if (window.matchMedia('(hover: hover)').matches) {
                        hoverTooltip.classList.add('hidden');
                    }
                });
            });

            // Project Details Modal System
            const modal = document.getElementById('projectModal');
            const closeModalBtn = document.getElementById('closeModalBtn');
            const actionToast = document.getElementById('actionToast');

            const modalImg = document.getElementById('modalImg');
            const modalTitle = document.getElementById('modalTitle');
            const modalTag = document.getElementById('modalTag');
            const modalStack = document.getElementById('modalStack');
            const modalRole = document.getElementById('modalRole');
            const modalStatusIcon = document.getElementById('modalStatusIcon');
            const modalStatusLabel = document.getElementById('modalStatusLabel');

            const btnGithub = document.getElementById('btnGithub');
            const btnLive = document.getElementById('btnLive');
            const btnCaseStudy = document.getElementById('btnCaseStudy');

            // Dynamic Auto-Pagination Elements
            const dynamicPageTarget = document.getElementById('dynamicPageTarget');
            const paginationBar = document.getElementById('paginationBar');
            const dotPagination = document.getElementById('dotPagination');
            const prevStepBtn = document.getElementById('prevStepBtn');
            const nextStepBtn = document.getElementById('nextStepBtn');

            let activePageIndex = 0;
            let pageElements = [];

            function renderPaginationDots() {
                dotPagination.innerHTML = '';
                pageElements.forEach((_, idx) => {
                    const dot = document.createElement('button');
                    dot.className = `dot-circle ${idx === activePageIndex ? 'active' : ''}`;
                    dot.addEventListener('click', () => switchPage(idx));
                    dotPagination.appendChild(dot);
                });

                prevStepBtn.disabled = activePageIndex === 0;
                nextStepBtn.disabled = activePageIndex === pageElements.length - 1;

                prevStepBtn.classList.toggle('opacity-30', activePageIndex === 0);
                nextStepBtn.classList.toggle('opacity-30', activePageIndex === pageElements.length - 1);
            }

            function switchPage(idx) {
                if (idx < 0 || idx >= pageElements.length) return;
                activePageIndex = idx;

                pageElements.forEach((el, i) => {
                    el.classList.toggle('hidden', i !== activePageIndex);
                });

                renderPaginationDots();
            }

            prevStepBtn.addEventListener('click', () => switchPage(activePageIndex - 1));
            nextStepBtn.addEventListener('click', () => switchPage(activePageIndex + 1));

            function showToast(msg, type = 'info') {
                const actionToast = document.getElementById('actionToast');
                const toastIcon = document.getElementById('toastIcon');
                const toastMessage = document.getElementById('toastMessage');

                if (!actionToast) return;

                // Set message text
                toastMessage.textContent = msg;

                // Configure icon styling based on status type
                if (type === 'success') {
                    toastIcon.className = 'flex items-center justify-center w-5 h-5 rounded-lg text-[0.65rem] shrink-0 bg-emerald-500/20 text-emerald-400 dark:text-emerald-600';
                    toastIcon.innerHTML = '<i class="lni lni-checkmark"></i>';
                } else if (type === 'error') {
                    toastIcon.className = 'flex items-center justify-center w-5 h-5 rounded-lg text-[0.65rem] shrink-0 bg-rose-500/20 text-rose-400 dark:text-rose-600';
                    toastIcon.innerHTML = '<i class="lni lni-close"></i>';
                } else {
                    toastIcon.className = 'flex items-center justify-center w-5 h-5 rounded-lg text-[0.65rem] shrink-0 bg-amber-500/20 text-amber-400 dark:text-amber-600';
                    toastIcon.innerHTML = '<i class="lni lni-information"></i>';
                }

                // Display Toast with Animation
                actionToast.classList.remove('hidden');
                requestAnimationFrame(() => {
                    actionToast.classList.remove('translate-y-2', 'opacity-0');
                    actionToast.classList.add('flex', 'translate-y-0', 'opacity-100');
                });

                // Auto-hide after 3.5 seconds
                clearTimeout(window.toastTimer);
                window.toastTimer = setTimeout(() => {
                    actionToast.classList.remove('translate-y-0', 'opacity-100');
                    actionToast.classList.add('translate-y-2', 'opacity-0');
                    setTimeout(() => {
                        actionToast.classList.add('hidden');
                        actionToast.classList.remove('flex');
                    }, 300);
                }, 3500);
            }

            // Dynamic Atomic Group Pagination Engine
            function setupDynamicContentPages(data) {
                dynamicPageTarget.innerHTML = '';
                pageElements = [];
                activePageIndex = 0;

                const rawSections = [];

                if (data.description) {
                    rawSections.push({ title: 'Overview', type: 'text', text: data.description });
                }

                if (data.problem) {
                    rawSections.push({ title: 'Problem & Solution', type: 'text', text: data.problem });
                }

                if (data.features) {
                    const featItems = data.features.split(',').map(f => f.trim()).filter(f => f.length > 0);
                    rawSections.push({ title: 'Key Features', type: 'list', items: featItems });
                }

                const isMobileView = window.innerWidth < 768;

                if (isMobileView) {
                    paginationBar.classList.add('hidden');
                    paginationBar.classList.remove('flex');

                    rawSections.forEach((sec) => {
                        const secBlock = document.createElement('div');
                        secBlock.className = 'space-y-1 py-1';
                        secBlock.innerHTML = `<h4 class="text-[0.65rem] tracking-widest uppercase font-semibold text-gray-400 mb-1">${sec.title}</h4>`;

                        if (sec.type === 'list') {
                            const ul = document.createElement('ul');
                            ul.className = 'space-y-1 text-xs text-gray-600 dark:text-gray-300';
                            sec.items.forEach(item => {
                                const li = document.createElement('li');
                                li.className = 'flex items-start gap-1.5';
                                li.innerHTML = `<span class="text-gray-400">•</span> <span>${item}</span>`;
                                ul.appendChild(li);
                            });
                            secBlock.appendChild(ul);
                        } else {
                            const p = document.createElement('p');
                            p.className = 'text-xs text-gray-600 dark:text-gray-300 leading-relaxed';
                            p.textContent = sec.text;
                            secBlock.appendChild(p);
                        }
                        dynamicPageTarget.appendChild(secBlock);
                    });
                    return;
                }

                function createPageContainer(isHidden = false) {
                    const page = document.createElement('div');
                    page.className = `space-y-4 text-left h-full no-scrollbar overflow-hidden ${isHidden ? 'hidden' : ''}`;
                    dynamicPageTarget.appendChild(page);
                    pageElements.push(page);
                    return page;
                }

                let currentPage = createPageContainer(false);
                const maxPageHeight = dynamicPageTarget.clientHeight || 230;

                rawSections.forEach((sec) => {
                    const secBlock = document.createElement('div');
                    secBlock.className = 'space-y-1 py-1';
                    secBlock.innerHTML = `<h4 class="text-[0.65rem] tracking-widest uppercase font-semibold text-gray-400 mb-1">${sec.title}</h4>`;

                    if (sec.type === 'list') {
                        const ul = document.createElement('ul');
                        ul.className = 'space-y-1 text-xs text-gray-600 dark:text-gray-300';
                        sec.items.forEach(item => {
                            const li = document.createElement('li');
                            li.className = 'flex items-start gap-1.5';
                            li.innerHTML = `<span class="text-gray-400">•</span> <span>${item}</span>`;
                            ul.appendChild(li);
                        });
                        secBlock.appendChild(ul);
                    } else {
                        const p = document.createElement('p');
                        p.className = 'text-xs text-gray-600 dark:text-gray-300 leading-relaxed';
                        p.textContent = sec.text;
                        secBlock.appendChild(p);
                    }

                    // Append to current page to test real geometric height
                    currentPage.appendChild(secBlock);

                    // If adding this entire block pushes page past max height, move title + content together to a new page
                    if (currentPage.children.length > 1 && currentPage.scrollHeight > maxPageHeight) {
                        currentPage.removeChild(secBlock);
                        currentPage = createPageContainer(true);
                        currentPage.appendChild(secBlock);
                    }
                });

                if (pageElements.length > 1) {
                    paginationBar.classList.remove('hidden');
                    paginationBar.classList.add('flex');
                    switchPage(0);
                } else {
                    paginationBar.classList.add('hidden');
                    paginationBar.classList.remove('flex');
                }
            }

            function openModal(data) {
                document.body.classList.add('modal-active-body');

                modalImg.src = data.img || 'images/project1.webp';
                modalTitle.textContent = data.title;
                modalTag.textContent = data.tag;
                modalRole.textContent = data.role || 'Developer';

                // Status Tag
                const statusType = data.statusType || 'live';
                const config = statusConfig[statusType] || statusConfig.live;
                modalStatusIcon.innerHTML = config.icon;
                modalStatusLabel.textContent = data.statusLabel || config.defaultText;

                // Stack Badges
                modalStack.innerHTML = '';
                const stackList = data.stack ? data.stack.split(',') : ['HTML', 'CSS', 'JS'];
                stackList.forEach(tech => {
                    const span = document.createElement('span');
                    span.className = 'px-2 py-0.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 text-[0.6rem] rounded-md font-medium';
                    span.textContent = tech.trim();
                    modalStack.appendChild(span);
                });

                // Configure Action Buttons
                configureButton(btnGithub, data.github, 'Currently in development');
                configureButton(btnLive, data.live, 'Live preview is not available yet');
                configureButton(btnCaseStudy, data.casestudy, 'Case study is not available yet');

                // Reveal Modal First so DOM height calculations are exact
                modal.classList.remove('modal-closed');
                modal.classList.add('modal-open');

                // Run smart atomic placement logic
                setupDynamicContentPages(data);
                document.getElementById('modalContentGrid').scrollTop = 0;
            }

            function configureButton(btn, url, fallbackMsg) {
                if (url && url.trim() !== '') {
                    btn.href = url;
                    btn.onclick = null;
                    btn.classList.remove('btn-disabled');
                } else {
                    btn.href = '#';
                    btn.onclick = (e) => {
                        e.preventDefault();
                        showToast(fallbackMsg);
                    };
                    btn.classList.add('btn-disabled');
                }
            }

            function closeModal() {
                modal.classList.remove('modal-open');
                modal.classList.add('modal-closed');
                setTimeout(() => {
                    document.body.classList.remove('modal-active-body');
                }, 250);
            }

            closeModalBtn.addEventListener('click', closeModal);
            modal.addEventListener('click', (e) => {
                if (e.target === modal) closeModal();
            });

            document.querySelectorAll('.project-card').forEach(card => {
                card.addEventListener('click', (e) => {
                    if (isLongPressing) return;
                    e.preventDefault();
                    hoverTooltip.classList.add('hidden');
                    const dataset = card.dataset;
                    openModal(dataset);
                });
            });

            // Intersection Observer
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        if (entry.target.classList.contains('scroll-hidden')) entry.target.classList.add('scroll-visible');
                        if (entry.target.classList.contains('scroll-hidden-left')) entry.target.classList.add('scroll-visible-x');
                        if (entry.target.classList.contains('scroll-hidden-right')) entry.target.classList.add('scroll-visible-x');
                        entry.target.querySelectorAll('.counter').forEach(animateCounter);
                        observer.unobserve(entry.target);
                    }
                });
            }, { root: website, threshold: 0.15 });

            document.querySelectorAll('.scroll-hidden, .scroll-hidden-left, .scroll-hidden-right').forEach(el => observer.observe(el));
            const syncReducedMotion = () => {
                if (reducedMotion.matches) document.querySelectorAll('.counter').forEach(el => { el.dataset.animated = 'true'; el.textContent = el.dataset.target + '+'; });
            };
            syncReducedMotion();
            reducedMotion.addEventListener('change', syncReducedMotion);

            function animateCounter(el) {
                if (el.dataset.animated) return;
                el.dataset.animated = "true";
                const target = parseInt(el.dataset.target, 10);
                if (reducedMotion.matches) { el.textContent = target + '+'; return; }
                let current = 0;
                const increment = target / 40;
                const timer = setInterval(() => {
                    current += increment;
                    if (reducedMotion.matches) current = target;
                    if (current >= target) {
                        current = target;
                        clearInterval(timer);
                    }
                    el.textContent = Math.floor(current) + '+';
                }, 25);
            }

            // Scroll Active Navigation
            const navItems = document.querySelectorAll('.nav-item[data-section]');
            const sections = document.querySelectorAll('section');
            const progressDots = document.querySelectorAll('#section-progress a');

            const updateActiveNavigation = () => {
                let current = "hero";
                const scrollPos = website.scrollTop;
                sections.forEach(section => {
                    if (scrollPos >= section.getBoundingClientRect().top - website.getBoundingClientRect().top + scrollPos - 300) {
                        current = section.getAttribute('id');
                    }
                });
                navItems.forEach(item => {
                    item.classList.toggle('nav-active', item.dataset.section === current);
                });
                progressDots.forEach(dot => {
                    if (dot.dataset.progressSection === current) dot.setAttribute('aria-current', 'location');
                    else dot.removeAttribute('aria-current');
                });
            };
            let navigationFrame = 0;
            website.addEventListener('scroll', () => {
                if (!navigationFrame) navigationFrame = requestAnimationFrame(() => { navigationFrame = 0; updateActiveNavigation(); });
            }, { passive: true });
            const hero = document.getElementById('hero');
            if (typeof IntersectionObserver !== 'undefined') new IntersectionObserver(([entry]) => {
                hero.classList.toggle('hero-offscreen', !entry.isIntersecting);
            }, {root: website}).observe(hero);
            document.addEventListener('visibilitychange', () => document.documentElement.classList.toggle('page-hidden', document.hidden));
            updateActiveNavigation();
            window.addEventListener('load', updateActiveNavigation, { once: true });

            // Form Handler - Integrated with Web3Forms
            document.getElementById('contactForm').addEventListener('submit', async (e) => {
                e.preventDefault();
                const form = e.target;
                const btn = form.querySelector('button');

                btn.textContent = 'Sending...';
                btn.disabled = true;

                const formData = new FormData(form);

                try {
                    const response = await fetch('https://api.web3forms.com/submit', {
                        method: 'POST',
                        body: formData
                    });

                    const data = await response.json();

                    if (response.ok && data.success) {
                        btn.textContent = 'Send Message';
                        btn.disabled = false;
                        form.reset();
                        showToast('Message sent successfully! I will get back to you soon.', 'success');
                    } else {
                        btn.textContent = 'Send Message';
                        btn.disabled = false;
                        showToast(data.message || 'Error sending message. Please try again.', 'error');
                    }
                } catch (error) {
                    btn.textContent = 'Send Message';
                    btn.disabled = false;
                    showToast('Network error. Please check your connection and try again.', 'error');
                }
            });
            // Smooth Scroll
            document.addEventListener('click', (e) => {
                const trigger = e.target.closest('a[href^="#"], [data-target^="#"]');
                if (!trigger) return;

                const targetId = trigger.getAttribute('href') || trigger.getAttribute('data-target');
                if (!targetId || targetId === '#') return;

                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    e.preventDefault();
                    const targetPos = targetElement.getBoundingClientRect().top - website.getBoundingClientRect().top + website.scrollTop;
                    website.scrollTo({ top: targetPos, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
                }
            });

            // Protection Rules
            document.addEventListener('contextmenu', e => e.preventDefault());
            document.addEventListener('selectstart', e => e.preventDefault());
            document.addEventListener('copy', e => e.preventDefault());

            document.addEventListener('keydown', (e) => {
                if (
                    e.key === 'F12' ||
                    (e.ctrlKey && e.shiftKey && ['I', 'J', 'C'].includes(e.key.toUpperCase())) ||
                    (e.ctrlKey && e.key.toLowerCase() === 'u')
                ) {
                    e.preventDefault();
                }
            });
        });
    