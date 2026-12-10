import globals from 'globals';

export default [
    {
        ignores: ['node_modules/**'],
    },
    {
        files: ['index.js', 'src/**/*.js'],
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: {
                ...globals.browser,
                // Libraries SillyTavern loads as globals.
                $: 'readonly',
                jQuery: 'readonly',
                toastr: 'readonly',
                SillyTavern: 'readonly',
                DOMPurify: 'readonly',
                Handlebars: 'readonly',
                moment: 'readonly',
                Fuse: 'readonly',
            },
        },
        rules: {
            'no-undef': 'error',
            'no-unused-vars': ['warn', { args: 'none' }],
        },
    },
    {
        files: ['tools/**/*.mjs'],
        languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: globals.node },
    },
];
