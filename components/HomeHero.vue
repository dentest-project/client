<template>
  <section class="HomeHero">
    <h2 class="HomeHero-title">A Behavior Driven Development solution</h2>
    <el-space class="HomeHero-actions" :size="12" wrap>
      <el-button :tag="NuxtLink" :to="$routes.register()" type="primary" size="large">Register</el-button>
      <el-button :tag="NuxtLink" :to="$routes.login()" size="large">Log in</el-button>
    </el-space>

    <ClientOnly>
      <el-steps
        class="HomeHero-steps"
        :active="4"
        finish-status="process"
        :direction="isNarrow ? 'vertical' : 'horizontal'"
        :align-center="!isNarrow"
        :space="isNarrow ? 84 : undefined"
      >
        <el-step title="Specify" description="Write your specifications online" />
        <el-step title="Code" description="Pull them as Gherkin features and start coding" />
        <el-step title="Validate" description="They are now acting as automated tests" />
        <el-step title="Document" description="Then, after release, as online documentation" />
      </el-steps>
    </ClientOnly>

    <div class="HomeHero-hints">
      <HomeHint
        image="/cucumber-logo.png"
        alt="Gherkin"
        content="Uses Gherkin to adapt to any project"
      />
      <HomeHint
        image="/jetbrains-logo.png"
        alt="Jetbrains"
        content="JetBrains IDEs integration"
      />
      <HomeHint
        image="/vscode-logo.png"
        alt="VSCode"
        content="VSCode IDE integration"
      />
      <HomeHint
        image="/jira-logo.png"
        alt="Jira"
        content="Jira integration"
      />
      <HomeHint content="AI agents integration">
        <template #media>
          <span class="HomeHero-agents">
            <img class="HomeHero-agent HomeHero-agent--spark" src="/claude-logo.svg" alt="Claude" />
            <img
              class="HomeHero-agent HomeHero-agent--symbol HomeHero-agent--onLight"
              src="/openai-logo-black.svg"
              alt="OpenAI Codex"
            />
            <img
              class="HomeHero-agent HomeHero-agent--symbol HomeHero-agent--onDark"
              src="/openai-logo-white.svg"
              alt="OpenAI Codex"
            />
          </span>
        </template>
      </HomeHint>
    </div>
  </section>
</template>

<script setup lang="ts">
import { NuxtLink } from '#components'

const isNarrow = useMediaQuery('(max-width: 640px)')
</script>

<style scoped>
.HomeHero {
  padding: 4rem 0 2rem;
}

.HomeHero-title {
  font-size: 2.5rem;
  letter-spacing: -0.03em;
  line-height: 1.1;
  max-width: 18ch;
  padding: 0;
}

.HomeHero-actions {
  margin-top: 1.75rem;
}

.HomeHero-steps {
  margin-top: 4rem;
}

.HomeHero-hints {
  border-top: 1px solid var(--el-border-color);
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
  justify-content: space-between;
  margin-top: 4rem;
  padding-top: 2rem;
}

.HomeHero-hints > * {
  max-width: 13.75rem;
}

.HomeHero-agents {
  align-items: center;
  display: flex;
  flex: none;
  height: 2.25rem;
}

.HomeHero-agent--spark {
  height: 1.75rem;
  margin-left: 0.25rem;
  width: 1.75rem;
}

.HomeHero-agent--symbol {
  height: 3.5rem;
  margin: 0 -0.625rem 0 -0.375rem;
  width: 3.5rem;
}

.HomeHero-agent--onDark,
html.dark .HomeHero-agent--onLight {
  display: none;
}

html.dark .HomeHero-agent--onDark {
  display: block;
}

@media (max-width: 640px) {
  .HomeHero {
    padding-top: 2rem;
  }

  .HomeHero-title {
    font-size: 2rem;
  }

  .HomeHero-steps {
    margin-top: 2.5rem;
  }

  .HomeHero-hints {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    margin-top: 2.5rem;
  }

  .HomeHero-hints > * {
    max-width: none;
  }

  .HomeHero-hints > :last-child {
    grid-column: 1 / -1;
  }
}
</style>
