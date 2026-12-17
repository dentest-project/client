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
  display: grid;
  gap: 1.5rem;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-top: 4rem;
  padding-top: 2rem;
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
    grid-template-columns: repeat(2, minmax(0, 1fr));
    margin-top: 2.5rem;
  }
}
</style>
