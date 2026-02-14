    // --- Store Implementation ---
    const createStore = (reducer, initialState) => {
        let state = initialState;
        const listeners = [];

        const getState = () => state;

        const dispatch = (action) => {
            state = reducer(state, action);
            listeners.forEach(listener => listener());
        };

        const subscribe = (listener) => {
            listeners.push(listener);
            return () => {
                const index = listeners.indexOf(listener);
                if (index > -1) {
                    listeners.splice(index, 1);
                }
            };
        };

        return { getState, dispatch, subscribe };
    };

    // --- Actions & Reducer ---
    const DELETE_ITEM = 'DELETE_ITEM';
    const ADD_ITEM = 'ADD_ITEM';
    const UPDATE_ITEM_TEXT = 'UPDATE_ITEM_TEXT';

    const listReducer = (state, action) => {
        switch (action.type) {
            case DELETE_ITEM:
                return state.filter(item => item.id !== action.payload.id);
            case ADD_ITEM:
                const newItem = {
                    id: `new-${Date.now()}-${Math.random()}`,
                    text: action.payload.text
                };
                // Prepend to top
                return [newItem, ...state];
            case UPDATE_ITEM_TEXT:
                return state.map(item => {
                    if (item.id === action.payload.id) {
                        return { ...item, text: action.payload.text };
                    }
                    return item;
                });
            default:
                return state;
        }
    };

    const ROW_HEIGHT = 40;
    const VIEWPORT_HEIGHT = 400;
    const ITEM_COUNT = 100000;
    const BUFFER = 5;

    const generateData = (count) => {
        return Array.from({ length: count }, (_, i) => ({
            id: i,
            text: `Item ${i}`
        }));
    };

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
                padding: 0 10px; /* Added padding for better look */
            }
        `;
        document.head.appendChild(style);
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

    // Initialize Store
    const initialState = generateData(ITEM_COUNT);
    const store = createStore(listReducer, initialState);

    const initVirtualList = (rootId, store) => {
        injectFunctionalStyles();
        const { scrollableContainer, spacer, container } = buildStructure(rootId);

        const visibleCount = Math.ceil(VIEWPORT_HEIGHT / ROW_HEIGHT);

        const render = () => {
            const items = store.getState();
            // Update spacer height as list size changes
            const totalHeight = items.length * ROW_HEIGHT;
            spacer.style.height = `${totalHeight}px`;

            const scrollTop = scrollableContainer.scrollTop;

            let start = Math.floor(scrollTop / ROW_HEIGHT);
            let end = start + visibleCount;

            start = Math.max(0, start - BUFFER);
            end = Math.min(items.length, end + BUFFER);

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
        const onScroll = () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    render();
                    ticking = false;
                });
                ticking = true;
            }
        };

        scrollableContainer.addEventListener('scroll', onScroll);

        // Subscribe to store changes
        store.subscribe(() => {
            // Re-render when store updates
            render();
        });

        render();
    };

    initVirtualList('root', store);

    // --- Control Panel ---
    const renderTopButtons = (store) => {
        const panel = document.createElement('div');
        panel.style.position = 'fixed';
        panel.style.top = '10px';
        panel.style.right = '10px';
        panel.style.background = 'white';
        panel.style.border = '1px solid black';
        panel.style.padding = '10px';
        panel.style.zIndex = '9999';
        panel.style.display = 'flex';
        panel.style.flexDirection = 'column';
        panel.style.gap = '5px';

        const addBtn = document.createElement('button');
        addBtn.innerText = 'Add Item to Top';
        addBtn.onclick = () => {
            store.dispatch({
                type: ADD_ITEM,
                payload: { text: `New Item ${Date.now()}` }
            });
        };

        const deleteBtn = document.createElement('button');
        deleteBtn.innerText = 'Delete Item #5';
        deleteBtn.onclick = () => {
            store.dispatch({
                type: DELETE_ITEM,
                payload: { id: 5 } // Hardcoded ID for demo
            });
        };

        const updateBtn = document.createElement('button');
        updateBtn.innerText = 'Update Item #5 Text';
        updateBtn.onclick = () => {
            store.dispatch({
                type: UPDATE_ITEM_TEXT,
                payload: { id: 5, text: `Updated Item 5 ${Date.now()}` }
            });
        };

        panel.appendChild(addBtn);
        panel.appendChild(deleteBtn);
        panel.appendChild(updateBtn);
        document.body.appendChild(panel);
    };

    renderTopButtons(store);