
import type { Config } from "tailwindcss";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				},
				// Enhanced color scheme with richer purples
				skrapper: {
					darkPurple: '#0a071a', // Darker purple background
					accent: '#8A2BE2', // Brighter purple accent
					accentHover: '#7B1FA2',
					success: '#10b981',
					pending: '#f59e0b',
					rejected: '#ef4444',
					cardBg: '#1a1740', // Darker card background
					cardBgLight: '#292761', // Slightly lighter for gradients
					lightPurple: '#2d2867', // Darker light purple
					purple: {
						50: '#F3E5F5',
						100: '#E1BEE7',
						200: '#CE93D8',
						300: '#BA68C8',
						400: '#AB47BC',
						500: '#9C27B0',
						600: '#8E24AA',
						700: '#7B1FA2',
						800: '#6A1B9A',
						900: '#4A148C'
					}
				}
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			keyframes: {
				'accordion-down': {
					from: {
						height: '0'
					},
					to: {
						height: 'var(--radix-accordion-content-height)'
					}
				},
				'accordion-up': {
					from: {
						height: 'var(--radix-accordion-content-height)'
					},
					to: {
						height: '0'
					}
				},
				'fade-in': {
					'0%': {
						opacity: '0'
					},
					'100%': {
						opacity: '1'
					}
				},
				'pulse-glow': {
					'0%, 100%': {
						boxShadow: '0 0 8px 2px rgba(138, 43, 226, 0.6)'
					},
					'50%': {
						boxShadow: '0 0 12px 4px rgba(138, 43, 226, 0.8)'
					}
				},
                'float': {
                    '0%, 100%': {
                        transform: 'translateY(0)'
                    },
                    '50%': {
                        transform: 'translateY(-10px)'
                    }
                },
                'lightning-glow': {
                    '0%, 100%': {
                        filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.8))'
                    },
                    '50%': {
                        filter: 'drop-shadow(0 0 16px rgba(255,255,255,1))'
                    }
                }
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'fade-in': 'fade-in 0.3s ease-in-out',
				'pulse-glow': 'pulse-glow 2s infinite',
                'float': 'float 3s ease-in-out infinite',
                'lightning-glow': 'lightning-glow 1.5s ease-in-out infinite'
			},
			boxShadow: {
				'glow': '0 0 15px 2px rgba(138, 43, 226, 0.5)',
				'card': '0 10px 25px -5px rgba(0, 0, 0, 0.3)',
				'purple': '0 4px 20px -2px rgba(138, 43, 226, 0.25)'
			},
			backgroundImage: {
				'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
				'dark-gradient': 'linear-gradient(to bottom right, #0a071a, #1a1740)',
				'purple-glow': 'radial-gradient(circle at center, rgba(138, 43, 226, 0.15), transparent 70%)'
			}
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
