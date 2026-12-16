import { defineConfig, globalIgnores } from "eslint/config";
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import angular from "angular-eslint";
import prettier from "eslint-config-prettier";

export default defineConfig([
	globalIgnores(["projects/**/*", "**/*.spec.ts"]),

	{
		files: ["**/*.ts"],

		extends: [
			js.configs.recommended,
			...tseslint.configs.recommended,
			...angular.configs.tsRecommended,
			prettier,
		],

		processor: angular.processInlineTemplates,

		languageOptions: {
			parserOptions: {
				project: ["tsconfig.json"],
			},
		},

		rules: {
			"@angular-eslint/directive-selector": [
				"error",
				{
					type: "attribute",
					prefix: "pph",
					style: "camelCase",
				},
			],

			"@angular-eslint/component-selector": [
				"error",
				{
					type: "element",
					prefix: "pph",
					style: "kebab-case",
				},
			],

			"@typescript-eslint/no-explicit-any": "warn",

			"@angular-eslint/prefer-inject": "off",

			"no-unused-vars": "off",
			"@typescript-eslint/no-unused-vars": [
				"warn",
				{
					argsIgnorePattern: "^_$",
					varsIgnorePattern: "^_$",
					caughtErrorsIgnorePattern: "^_$",
				},
			],

			"no-console": [
				"error",
				{
					allow: ["warn", "log", "info", "assert"],
				},
			],

			"@typescript-eslint/explicit-member-accessibility": "warn",

			"@typescript-eslint/no-namespace": [
				2,
				{
					allowDeclarations: true,
				},
			],

			"@typescript-eslint/no-inferrable-types": [
				"warn",
				{
					ignoreParameters: true,
					ignoreProperties: true,
				},
			],

			"@typescript-eslint/ban-ts-comment": "off",
		},
	},

	{
		files: ["**/*.html"],

		extends: [...angular.configs.templateRecommended, prettier],
	},
]);
