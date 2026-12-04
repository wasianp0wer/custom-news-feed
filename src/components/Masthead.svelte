<script lang="ts">
	import { page } from '$app/stores';

	interface Tab {
		name: string;
		route: string;
	}

	const tabs: Tab[] = [
		{ name: 'Home', route: '/' },
		{ name: 'Investigations', route: '/investigations' },
		{ name: 'Local', route: '/local' },
		{ name: 'Opinions', route: '/opinions' },
		{ name: 'Style', route: '/style' },
		{ name: 'Culture', route: '/entertainment' },
		{ name: 'Sports', route: '/sports' },
		{ name: 'Comics and Games', route: '/justforfun' }
	];

	let isOpen = $state(false);

	const today = new Date().toLocaleDateString('en-US', {
		weekday: 'long',
		month: 'long',
		day: 'numeric',
		year: 'numeric',
		timeZone: 'America/New_York'
	});
</script>

<header class="masthead">
	<div class="topbar">
		<a class="wordmark" href="/" onclick={() => (isOpen = false)}>2602 News</a>
		<div class="meta">
			<div>{today}</div>
			<div>News for the 703, 571, and 202</div>
		</div>
		<button
			class="menu-toggle"
			type="button"
			aria-label="Menu"
			aria-expanded={isOpen}
			onclick={() => (isOpen = !isOpen)}
		>
			{isOpen ? '✕' : '☰'}
		</button>
	</div>
	<nav class:is-open={isOpen}>
		<ul>
			{#each tabs as tab}
				<li>
					<a
						href={tab.route}
						aria-current={$page.url.pathname === tab.route ? 'page' : undefined}
						onclick={() => (isOpen = false)}>{tab.name}</a
					>
				</li>
			{/each}
		</ul>
	</nav>
</header>

<style>
	.masthead {
		width: 100%;
		max-width: var(--page-max);
		margin: 0 auto;
		padding: 16px var(--gutter) 0;
		box-sizing: border-box;
	}

	.topbar {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		border-bottom: 1px solid var(--color-rule);
		padding-bottom: 10px;
		position: relative;
	}

	.wordmark {
		font-family: var(--font-headline);
		font-size: var(--size-wordmark);
		font-weight: 700;
		color: var(--color-accent);
		letter-spacing: -0.01em;
		line-height: 1;
	}

	.wordmark:hover {
		text-decoration: none;
	}

	.meta {
		font-family: var(--font-ui);
		font-size: 11px;
		color: #555;
		text-align: right;
		line-height: 1.4;
	}

	.menu-toggle {
		display: none;
	}

	nav ul {
		display: flex;
		gap: 20px;
		margin: 0;
		padding: 0;
		list-style: none;
		border-bottom: 1px solid var(--color-rule);
		font-family: var(--font-ui);
		font-size: 12px;
		font-weight: 600;
	}

	nav a {
		display: block;
		padding: 9px 0;
		color: #222;
		white-space: nowrap;
	}

	nav a[aria-current='page'] {
		color: var(--color-accent);
		box-shadow: inset 0 -3px 0 var(--color-accent);
	}

	@media (max-width: 700px) {
		.topbar {
			flex-direction: column-reverse;
			align-items: center;
			gap: 4px;
		}

		.meta {
			text-align: center;
		}

		.menu-toggle {
			display: block;
			position: absolute;
			top: 0;
			right: 0;
			padding: 0.25rem 0.5rem;
			background: transparent;
			color: var(--color-accent);
			border: none;
			font-size: 20px;
		}

		.menu-toggle:hover {
			background: transparent;
		}

		nav {
			display: none;
		}

		nav.is-open {
			display: block;
		}

		nav ul {
			gap: 14px;
			overflow-x: auto;
		}
	}
</style>
