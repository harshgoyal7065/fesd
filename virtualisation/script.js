    const ROW_HEIGHT = 40;
    const VIEWPORT_HEIGHT = 400;
    const ITEM_COUNT = 100000;
    const BUFFER = 5;

    const injectFunctionalStyles = () => {
        const style = document.createElement('style');
        style.textContent = `
            /* The fixed window you look through */
            #scrollable-container {
                height: ${VIEWPORT_HEIGHT}px;
                width: 300px;
                overflow-y: auto;
                position: relative; 
                border: 1px solid black; /* As requested */
            }

            /* The invisible element that creates the scrollbar */
            #virtual-spacer {
                opacity: 0;
                pointer-events: none;
                width: 1px;
            }

            /* The item must be absolute to sit at the calculated pixel */
            .list-item {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: ${ROW_HEIGHT}px;
                box-sizing: border-box;
                border-bottom: 1px solid #ccc; /* Just to separate rows */
                display: flex;
                align-items: center;
            }
        `;
        document.head.appendChild(style);
    };

    const generateData = (count) => {
        return Array.from({ length: count }, (_, i) => ({
            id: i,
            text: `Item ${i}`
        }));
    };

    const buildStructure = (rootId) => {
        const root = document.getElementById(rootId);

        const scrollableContainer = document.createElement('div');
        scrollableContainer.id = 'scrollable-container';

        const spacer = document.createElement('div');
        spacer.id = 'virtual-spacer';

        const container = document.createElement('div');

        scrollableContainer.appendChild(spacer);
        scrollableContainer.appendChild(container);
        root.appendChild(scrollableContainer);

        return { scrollableContainer, spacer, container };
    };

    const initVirtualList = (rootId) => {
        injectFunctionalStyles();
        const items = generateData(ITEM_COUNT);
        const { scrollableContainer, spacer, container } = buildStructure(rootId);

        const totalHeight = ITEM_COUNT * ROW_HEIGHT;
        spacer.style.height = `${totalHeight}px`;

        const visibleCount = Math.ceil(VIEWPORT_HEIGHT / ROW_HEIGHT);

        const render = () => {
            const scrollTop = scrollableContainer.scrollTop;

            let start = Math.floor(scrollTop / ROW_HEIGHT);
            let end = start + visibleCount;

            start = Math.max(0, start - BUFFER);
            end = Math.min(ITEM_COUNT, end + BUFFER);

            const fragment = document.createDocumentFragment();

            for (let i = start; i < end; i++) {
                const item = items[i];

                const div = document.createElement('div');
                div.className = 'list-item';

                div.style.transform = `translateY(${i * ROW_HEIGHT}px)`;
                div.innerText = item.text;

                fragment.appendChild(div);
            }

            container.innerHTML = '';
            container.appendChild(fragment);
        };

        let ticking = false;
        scrollableContainer.addEventListener('scroll', () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    render();
                    ticking = false;
                });
                ticking = true;
            }
        });

        render();
    };

    initVirtualList('root');
