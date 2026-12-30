<template>
  <GenericPage
    :grouper="groupByTime"
    :get-entities="getRecents"
    :show-sort="false"
    :empty="{
      icon: LucideClock,
      title: 'No Recent Files',
      description: 'Try opening something to see it here.',
    }"
  />
</template>

<script setup>
import GenericPage from "@/components/GenericPage.vue"
import { getRecents } from "@/resources/files"
import { siteClock } from "@/utils/format"
import LucideClock from "~icons/lucide/clock"
// Broken - list view

function groupByTime(entities) {
  const today = siteClock()
  const grouped = {
    Today: [],
    "Earlier This Week": [],
    "Earlier This Month": [],
    "Earlier This Year": [],
    "Older Than a Year": [],
  }
  entities.forEach((file) => {
    const modifiedDate = siteClock(file.accessed)
    const yearDiff = today.getFullYear() - modifiedDate.getFullYear()
    const monthDiff = today.getMonth() - modifiedDate.getMonth() + yearDiff * 12 // Adjust for year difference
    const dayDiff = Math.floor((today - modifiedDate) / (1000 * 60 * 60 * 24))
    if (dayDiff === 0) {
      grouped["Today"].push(file)
    } else if (dayDiff <= 7) {
      grouped["Earlier This Week"].push(file)
    } else if (monthDiff === 0) {
      grouped["Earlier This Month"].push(file)
    } else if (yearDiff === 0) {
      grouped["Earlier This Year"].push(file)
    } else {
      grouped["Older Than a Year"].push(file)
    }
  })
  return grouped
}
</script>
