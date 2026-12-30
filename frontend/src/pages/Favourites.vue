<template>
  <GenericPage
    :get-entities="getFavourites"
    :empty="{
      icon: LucideStar,
      title: 'No Favorites Yet',
      description: 'You can save your favorites here.',
    }"
  />
</template>

<script setup>
import GenericPage from "@/components/GenericPage.vue"
import { getFavourites } from "@/resources/files"
import LucideStar from "~icons/lucide/star"
</script>
