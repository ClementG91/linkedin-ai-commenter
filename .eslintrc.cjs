module.exports = {
  root: true,
  env: {
    browser: true,
    es2022: true,
    webextensions: true,
    node: true
  },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:@typescript-eslint/recommended-requiring-type-checking',
    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
    'plugin:react/jsx-runtime'
  ],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    ecmaFeatures: {
      jsx: true
    },
    project: ['./tsconfig.json', './tsconfig.node.json', './tsconfig.test.json', './tsconfig.e2e.json']
  },
  plugins: ['@typescript-eslint', 'react', 'react-hooks'],
  settings: {
    react: {
      version: 'detect'
    }
  },
  rules: {
    // TypeScript
    '@typescript-eslint/no-unused-vars': ['error', { 
      argsIgnorePattern: '^_',
      varsIgnorePattern: '^_'
    }],
    '@typescript-eslint/explicit-function-return-type': ['warn', {
      allowExpressions: true,
      allowTypedFunctionExpressions: true,
      allowHigherOrderFunctions: true,
      allowDirectConstAssertionInArrowFunctions: true
    }],
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/no-non-null-assertion': 'error',
    '@typescript-eslint/prefer-nullish-coalescing': 'error',
    '@typescript-eslint/prefer-optional-chain': 'error',
    '@typescript-eslint/no-floating-promises': 'error',
    '@typescript-eslint/await-thenable': 'error',
    '@typescript-eslint/no-misused-promises': 'error',
    '@typescript-eslint/no-unnecessary-type-assertion': ['error', {
      typesToIgnore: ['string']
    }],
    '@typescript-eslint/strict-boolean-expressions': 'off', // Too strict for this project
    
    // React
    'react/react-in-jsx-scope': 'off', // Not needed with React 17+
    'react/prop-types': 'off', // Using TypeScript
    'react-hooks/rules-of-hooks': 'error',
    'react-hooks/exhaustive-deps': 'warn',
    'react/jsx-uses-react': 'off',
    'react/jsx-uses-vars': 'error',
    'react/no-unescaped-entities': 'error',
    'react/no-danger': 'error',
    'react/jsx-key': 'error',
    'react/jsx-no-duplicate-props': 'error',
    'react/jsx-no-undef': 'error',
    'react/jsx-pascal-case': 'error',
    'react/display-name': 'warn',
    
    // General
    'no-console': ['warn', { allow: ['error', 'warn'] }],
    'no-debugger': 'error',
    'no-alert': 'warn',
    'no-var': 'error',
    'prefer-const': 'error',
    'prefer-arrow-callback': 'error',
    'prefer-template': 'error',
    'prefer-spread': 'error',
    'prefer-rest-params': 'error',
    'no-eval': 'error',
    'no-implied-eval': 'error',
    'no-new-func': 'error',
    'no-script-url': 'error',
    'no-iterator': 'error',
    'no-proto': 'error',
    'no-return-await': 'warn',
    'require-await': 'warn',
    'no-throw-literal': 'error',
    'prefer-promise-reject-errors': 'error',
    'no-unused-expressions': 'error',
    'no-useless-call': 'error',
    'no-useless-concat': 'error',
    'no-useless-return': 'error',
    'no-void': 'off',
    'no-with': 'error',
    'eqeqeq': ['error', 'always', { null: 'ignore' }],
    'no-implicit-coercion': 'error',
    'no-nested-ternary': 'warn',
    'no-unneeded-ternary': 'error',
    'spaced-comment': ['error', 'always', {
      'line': { 'markers': ['/'] },
      'block': { 'balanced': true }
    }],
    'curly': ['error', 'all'],
    'dot-notation': 'error',
    'no-else-return': 'error',
    'no-empty-function': 'error',
    'no-implicit-globals': 'error',
    'no-lone-blocks': 'error',
    'no-multi-assign': 'error',
    'no-new': 'error',
    'no-new-wrappers': 'error',
    'no-octal-escape': 'error',
    'no-param-reassign': ['error', { props: true }],
    'no-return-assign': 'error',
    'no-self-compare': 'error',
    'no-sequences': 'error',
    'no-unmodified-loop-condition': 'error',
    'no-unused-labels': 'error',
    'no-useless-catch': 'error',
    'no-useless-escape': 'error',
    'radix': 'error',
    'yoda': 'error',
    'array-callback-return': 'error',
    'consistent-return': 'error',
    'default-case': 'error',
    'default-case-last': 'error',
    'no-case-declarations': 'error',
    'no-fallthrough': 'error',
    'no-redeclare': 'error',
    'no-shadow': 'off', // Using TypeScript version
    '@typescript-eslint/no-shadow': 'error',
    'no-shadow-restricted-names': 'error',
    'no-undef': 'off', // TypeScript handles this
    'no-use-before-define': 'off', // Using TypeScript version
    '@typescript-eslint/no-use-before-define': 'error',
    'no-useless-constructor': 'off', // Using TypeScript version
    '@typescript-eslint/no-useless-constructor': 'error',
    
    // Code quality
    'complexity': ['warn', 25],
    'max-depth': ['warn', 4],
    'max-lines': ['warn', 600],
    'max-lines-per-function': ['warn', 200],
    'max-nested-callbacks': ['warn', 4],
    'max-params': ['warn', 5],
    'max-statements': ['warn', 50],
    
    // Style (following project conventions)
    'indent': ['error', 2, { SwitchCase: 1 }],
    'quotes': ['error', 'single', { avoidEscape: true }],
    'semi': ['error', 'always'],
    'comma-dangle': ['error', 'never'],
    'comma-spacing': ['error', { before: false, after: true }],
    'comma-style': ['error', 'last'],
    'computed-property-spacing': ['error', 'never'],
    'func-call-spacing': ['error', 'never'],
    'key-spacing': ['error', { beforeColon: false, afterColon: true }],
    'keyword-spacing': ['error', { before: true, after: true }],
    'object-curly-spacing': ['error', 'always'],
    'array-bracket-spacing': ['error', 'never'],
    'block-spacing': ['error', 'always'],
    'brace-style': ['error', '1tbs', { allowSingleLine: false }],
    'camelcase': ['error', { properties: 'always' }],
    'eol-last': ['error', 'always'],
    'no-multiple-empty-lines': ['error', { max: 1, maxEOF: 0 }],
    'no-trailing-spaces': 'error',
    'padded-blocks': ['error', 'never'],
    'space-before-blocks': 'error',
    'space-before-function-paren': ['error', {
      anonymous: 'always',
      named: 'never',
      asyncArrow: 'always'
    }],
    'space-in-parens': ['error', 'never'],
    'space-infix-ops': 'error',
    'space-unary-ops': ['error', { words: true, nonwords: false }],
    'arrow-spacing': ['error', { before: true, after: true }],
    'arrow-parens': ['error', 'as-needed'],
    'arrow-body-style': ['error', 'as-needed'],
    'no-confusing-arrow': 'error',
    'no-duplicate-imports': 'error',
    'no-useless-rename': 'error',
    'object-shorthand': 'error',
    'prefer-destructuring': ['warn', {
      array: false,
      object: true
    }]
  },
  overrides: [
    {
      files: ['*.test.ts', '*.test.tsx', '*.spec.ts', '*.spec.tsx', 'tests/**/*.ts'],
      env: {
        node: true,
        es2022: true
      },
      rules: {
        '@typescript-eslint/no-explicit-any': 'off',
        'no-console': 'off',
        '@typescript-eslint/no-unsafe-assignment': 'off',
        '@typescript-eslint/no-unsafe-member-access': 'off',
        '@typescript-eslint/no-unsafe-call': 'off',
        '@typescript-eslint/no-unsafe-return': 'off',
        '@typescript-eslint/no-unsafe-argument': 'off',
        'max-lines-per-function': ['warn', { max: 500 }],
        'no-empty-function': 'off',
        '@typescript-eslint/no-empty-function': 'off',
        'no-nested-ternary': 'off',
        '@typescript-eslint/no-unused-vars': ['error', {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_'
        }]
      }
    },
    {
      files: ['*.js', '*.cjs'],
      parser: 'espree',
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module'
      },
      env: {
        node: true
      },
      rules: {
        // Only enable basic ESLint rules, disable all TypeScript rules
        'no-console': 'off'
      },
      // Don't extend TypeScript rules for JS files
      extends: []
    },
    {
      files: ['vite.config.ts', 'vitest.config.ts', 'scripts/**/*.ts'],
      env: {
        node: true
      },
      parserOptions: {
        project: ['./tsconfig.node.json']
      },
      rules: {
        'no-console': 'off',
        '@typescript-eslint/no-var-requires': 'off',
        '@typescript-eslint/no-unsafe-assignment': 'off',
        '@typescript-eslint/no-unsafe-call': 'off',
        '@typescript-eslint/no-unsafe-member-access': 'off',
        '@typescript-eslint/explicit-function-return-type': 'off',
        '@typescript-eslint/prefer-nullish-coalescing': 'off',
        '@typescript-eslint/no-unsafe-return': 'off',
        '@typescript-eslint/no-explicit-any': 'off',
        'no-empty-function': 'off'
      }
    },
    {
      files: ['tests/**/*.ts', 'tests/**/*.tsx'],
      parserOptions: {
        project: ['./tsconfig.test.json']
      }
    },
    {
      files: ['e2e/**/*.ts', 'playwright.config.ts'],
      parserOptions: {
        project: ['./tsconfig.e2e.json']
      },
      rules: {
        'no-console': 'off',
        '@typescript-eslint/no-unsafe-assignment': 'off',
        '@typescript-eslint/no-unsafe-member-access': 'off',
        '@typescript-eslint/no-unsafe-call': 'off',
        '@typescript-eslint/explicit-function-return-type': 'off'
      }
    },
    {
      files: ['src/content.ts'],
      rules: {
        'no-console': ['warn', { allow: ['error'] }]
      }
    },
    {
      files: ['src/services/mistral.ts'],
      rules: {
        'camelcase': 'off' // Mistral API requires snake_case for max_tokens and response_format
      }
    },
    {
      files: ['src/components/Popup.tsx'],
      rules: {
        'no-alert': 'off', // window.confirm is standard for critical confirmations in browser extensions
        'max-lines-per-function': ['warn', { max: 310 }], // Complex component with multiple sub-components
        'max-lines': ['warn', { max: 660 }] // Complex component file
      }
    },
    {
      files: ['src/components/ProfileForm.tsx'],
      rules: {
        'max-lines-per-function': ['warn', { max: 400 }] // Complex form with auto-save logic
      }
    },
    {
      files: ['src/content.ts'],
      rules: {
        'max-lines': ['warn', { max: 650 }], // Complex content script with multiple handlers
        'max-lines-per-function': ['warn', { max: 130 }], // Complex event handlers with error management
        'max-statements': ['warn', { max: 100 }], // Complex async handlers with error management
        'complexity': ['warn', { max: 30 }] // Complex error handling logic
      }
    },
    {
      files: ['src/services/mistral.ts'],
      rules: {
        'max-lines-per-function': ['warn', { max: 250 }], // Complex API function with error handling
        'max-statements': ['warn', { max: 90 }] // Complex function with multiple validation steps and error handling
      }
    }
  ],
  ignorePatterns: [
    'dist',
    'node_modules',
    '*.js',
    '*.cjs',
    '*.mjs'
  ]
};


