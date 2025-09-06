import { defineConfig } from "vite";
import path from 'path';

export default defineConfig({
	server: {
		port: 6969,
		open: true,
	},
	resolve: {
		alias: {
			'src': path.resolve(__dirname, 'src'),
            '@common': path.resolve(__dirname, '../common'),
		},
	},
});
