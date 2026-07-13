// AI Content Studio — module excerpt load and draft generation.
define(['core/ajax', 'core/str', 'core/notification'], function(Ajax, Str, Notification) {
    const STRINGS = [
        {key: 'contentstudiogenerate', component: 'local_aitutor'},
        {key: 'contentstudioloading', component: 'local_aitutor'},
        {key: 'contentstudiosuccess', component: 'local_aitutor'},
        {key: 'contentstudioerror', component: 'local_aitutor'},
    ];

    /**
     * @param {number} courseid
     */
    const init = (courseid) => {
        const root = document.getElementById('local-aitutor-content-studio');
        if (!root || root.dataset.studioBound === '1') {
            return;
        }
        root.dataset.studioBound = '1';

        const moduleSelect = document.getElementById('local-aitutor-module');
        const draftTypeSelect = document.getElementById('local-aitutor-drafttype');
        const excerptArea = document.getElementById('local-aitutor-excerpt');
        const generateBtn = document.getElementById('local-aitutor-generate');
        const statusNode = document.getElementById('local-aitutor-studio-status');

        let strings = {
            generate: 'Generate draft',
            loading: 'Generating draft…',
            success: 'Draft saved. Review it in the drafts queue.',
            error: 'Content generation failed. Please try again.',
        };

        Str.get_strings(STRINGS).then((resolved) => {
            strings = {
                generate: resolved[0],
                loading: resolved[1],
                success: resolved[2],
                error: resolved[3],
            };
            if (generateBtn) {
                generateBtn.textContent = strings.generate;
            }
        });

        const setStatus = (message, type) => {
            if (!statusNode) {
                return;
            }
            statusNode.textContent = message;
            statusNode.className = 'local-aitutor-studio-status mt-3 alert alert-' + (type || 'secondary');
        };

        const setLoading = (active) => {
            root.classList.toggle('is-loading', active);
            if (generateBtn) {
                generateBtn.disabled = active;
            }
            if (moduleSelect) {
                moduleSelect.disabled = active;
            }
            if (draftTypeSelect) {
                draftTypeSelect.disabled = active;
            }
        };

        moduleSelect?.addEventListener('change', async () => {
            const cmid = parseInt(moduleSelect.value, 10);
            if (!Number.isFinite(cmid) || cmid < 1) {
                if (excerptArea) {
                    excerptArea.value = '';
                }
                return;
            }
            setLoading(true);
            try {
                const result = await Ajax.call([{
                    methodname: 'local_aitutor_get_module_excerpt',
                    args: {courseid: courseid, cmid: cmid},
                }])[0];
                if (excerptArea) {
                    excerptArea.value = result.excerpt || '';
                }
                setStatus('', 'secondary');
            } catch (err) {
                setStatus(strings.error, 'danger');
            } finally {
                setLoading(false);
            }
        });

        generateBtn?.addEventListener('click', async () => {
            const cmid = parseInt(moduleSelect?.value || '0', 10);
            const drafttype = draftTypeSelect?.value || '';
            const sourceexcerpt = excerptArea?.value?.trim() || '';

            if (!drafttype || sourceexcerpt === '') {
                setStatus(strings.error, 'warning');
                return;
            }

            setLoading(true);
            setStatus(strings.loading, 'info');

            try {
                const result = await Ajax.call([{
                    methodname: 'local_aitutor_generate_content',
                    args: {
                        courseid: courseid,
                        cmid: cmid || 0,
                        drafttype: drafttype,
                        sourceexcerpt: sourceexcerpt,
                    },
                }])[0];

                setStatus(strings.success + ' (#' + result.draftid + ')', 'success');
                Notification.addNotification({
                    message: strings.success,
                    type: 'success',
                });
            } catch (err) {
                setStatus(strings.error, 'danger');
            } finally {
                setLoading(false);
            }
        });
    };

    return {init: init};
});
