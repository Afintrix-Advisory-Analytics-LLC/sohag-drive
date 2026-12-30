import frappeUIPreset from "frappe-ui/src/tailwind/preset"

export default {
  presets: [frappeUIPreset],
  theme: { extend: { colors: {"gray":{"50":"#F9FAFD","100":"#EEF0F6","200":"#E4E7F0","300":"#C9CEDF","400":"#9AA0B8","500":"#70788F","600":"#70788F","700":"#393A56","800":"#393A56","900":"#0E1340"},"neutral":{"50":"#F9FAFD","100":"#EEF0F6","200":"#E4E7F0","300":"#C9CEDF","400":"#9AA0B8","500":"#70788F","600":"#70788F","700":"#393A56","800":"#393A56","900":"#0E1340"},"zinc":{"50":"#F9FAFD","100":"#EEF0F6","200":"#E4E7F0","300":"#C9CEDF","400":"#9AA0B8","500":"#70788F","600":"#70788F","700":"#393A56","800":"#393A56","900":"#0E1340"},"slate":{"50":"#F9FAFD","100":"#EEF0F6","200":"#E4E7F0","300":"#C9CEDF","400":"#9AA0B8","500":"#70788F","600":"#70788F","700":"#393A56","800":"#393A56","900":"#0E1340"},"blue":{"50":"#EEF1FD","100":"#EEF1FD","200":"#C9CEDF","300":"#8FA0EC","400":"#8FA0EC","500":"#1E39D6","600":"#1E39D6","700":"#121CA4","800":"#121CA4","900":"#0E1340"},"primary":{"50":"#EEF1FD","100":"#EEF1FD","200":"#C9CEDF","300":"#8FA0EC","400":"#8FA0EC","500":"#1E39D6","600":"#1E39D6","700":"#121CA4","800":"#121CA4","900":"#0E1340"},"amber":{"50":"#FDF5E7","100":"#FDF5E7","200":"#D5AA55","300":"#D5AA55","400":"#D5AA55","500":"#D5AA55","600":"#B77F27","700":"#8A5E12","800":"#8A5E12","900":"#8A5E12"},"red":{"50":"#FCEEEC","100":"#FCEEEC","200":"#FCEEEC","300":"#C0392B","400":"#C0392B","500":"#C0392B","600":"#C0392B","700":"#C0392B","800":"#C0392B","900":"#C0392B"},"black":"#0E1340","green":{"50":"#ECF7F0","100":"#ECF7F0","200":"#ECF7F0","300":"#15803D","400":"#15803D","500":"#15803D","600":"#15803D","700":"#15803D","800":"#15803D","900":"#15803D"},"teal":{"50":"#ECF7F0","100":"#ECF7F0","200":"#ECF7F0","300":"#15803D","400":"#15803D","500":"#15803D","600":"#15803D","700":"#15803D","800":"#15803D","900":"#15803D"},"orange":{"50":"#FDF5E7","100":"#FDF5E7","200":"#FDF5E7","300":"#B45309","400":"#B45309","500":"#B45309","600":"#B45309","700":"#B45309","800":"#B45309","900":"#B45309"},"yellow":{"50":"#FDF5E7","100":"#FDF5E7","200":"#FDF5E7","300":"#B45309","400":"#B45309","500":"#B45309","600":"#B45309","700":"#B45309","800":"#B45309","900":"#B45309"},"cyan":{"50":"#EEF1FD","100":"#EEF1FD","200":"#C9CEDF","300":"#8FA0EC","400":"#8FA0EC","500":"#1E39D6","600":"#1E39D6","700":"#121CA4","800":"#121CA4","900":"#0E1340"},"purple":{"50":"#EEF1FD","100":"#EEF1FD","200":"#C9CEDF","300":"#8FA0EC","400":"#8FA0EC","500":"#1E39D6","600":"#1E39D6","700":"#121CA4","800":"#121CA4","900":"#0E1340"},"violet":{"50":"#EEF1FD","100":"#EEF1FD","200":"#C9CEDF","300":"#8FA0EC","400":"#8FA0EC","500":"#1E39D6","600":"#1E39D6","700":"#121CA4","800":"#121CA4","900":"#0E1340"},"pink":{"50":"#FCEEEC","100":"#FCEEEC","200":"#FCEEEC","300":"#C0392B","400":"#C0392B","500":"#C0392B","600":"#C0392B","700":"#C0392B","800":"#C0392B","900":"#C0392B"},"dark-blue":{"50":"var(--ax-heading)","100":"var(--ax-heading)","200":"var(--ax-heading)","300":"var(--ax-heading)","400":"var(--ax-heading)","500":"var(--ax-heading)","600":"var(--ax-heading)","700":"var(--ax-info-tint)","800":"var(--ax-info-tint)","900":"var(--ax-info-tint)"},"dark-cyan":{"50":"var(--ax-heading)","100":"var(--ax-heading)","200":"var(--ax-heading)","300":"var(--ax-heading)","400":"var(--ax-heading)","500":"var(--ax-heading)","600":"var(--ax-heading)","700":"var(--ax-info-tint)","800":"var(--ax-info-tint)","900":"var(--ax-info-tint)"},"dark-purple":{"50":"var(--ax-heading)","100":"var(--ax-heading)","200":"var(--ax-heading)","300":"var(--ax-heading)","400":"var(--ax-heading)","500":"var(--ax-heading)","600":"var(--ax-heading)","700":"var(--ax-info-tint)","800":"var(--ax-info-tint)","900":"var(--ax-info-tint)"},"dark-green":{"50":"var(--ax-ok)","100":"var(--ax-ok)","200":"var(--ax-ok)","300":"var(--ax-ok)","400":"var(--ax-ok)","500":"var(--ax-ok)","600":"var(--ax-ok)","700":"var(--ax-ok-tint)","800":"var(--ax-ok-tint)","900":"var(--ax-ok-tint)"},"dark-teal":{"50":"var(--ax-ok)","100":"var(--ax-ok)","200":"var(--ax-ok)","300":"var(--ax-ok)","400":"var(--ax-ok)","500":"var(--ax-ok)","600":"var(--ax-ok)","700":"var(--ax-ok-tint)","800":"var(--ax-ok-tint)","900":"var(--ax-ok-tint)"},"dark-orange":{"50":"var(--ax-warn)","100":"var(--ax-warn)","200":"var(--ax-warn)","300":"var(--ax-warn)","400":"var(--ax-warn)","500":"var(--ax-warn)","600":"var(--ax-warn)","700":"var(--ax-warn-tint)","800":"var(--ax-warn-tint)","900":"var(--ax-warn-tint)"},"dark-yellow":{"50":"var(--ax-warn)","100":"var(--ax-warn)","200":"var(--ax-warn)","300":"var(--ax-warn)","400":"var(--ax-warn)","500":"var(--ax-warn)","600":"var(--ax-warn)","700":"var(--ax-warn-tint)","800":"var(--ax-warn-tint)","900":"var(--ax-warn-tint)"},"dark-pink":{"50":"var(--ax-bad)","100":"var(--ax-bad)","200":"var(--ax-bad)","300":"var(--ax-bad)","400":"var(--ax-bad)","500":"var(--ax-bad)","600":"var(--ax-bad)","700":"var(--ax-bad-tint)","800":"var(--ax-bad-tint)","900":"var(--ax-bad-tint)"},"dark-red":{"50":"var(--ax-bad)","100":"var(--ax-bad)","200":"var(--ax-bad)","300":"var(--ax-bad)","400":"var(--ax-bad)","500":"var(--ax-bad)","600":"var(--ax-bad)","700":"var(--ax-bad-tint)","800":"var(--ax-bad-tint)","900":"var(--ax-bad-tint)"}} } },
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
    "./node_modules/frappe-ui/src/components/**/*.{vue,js,ts,jsx,tsx}",
    "../node_modules/frappe-ui/src/components/**/*.{vue,js,ts,jsx,tsx}",
  ],
  safelist: [
    "text-[13px]",
    "text-[14px]",
    "text-[15px]",
    "text-[16px]",
    "text-[17px]",
    "text-[18px]",
    "text-[18px]",
    "text-[19px]",
    "leading-[1.2]",
    "leading-[1.4]",
    "leading-[1.5]",
    "leading-[1.6]",
    "leading-[1.8]",
    "leading-[2]",
    "leading-[2.2]",
    "leading-[2.5]",
    "leading-[3]",
  ],
  variants: {
    extend: {
      display: ["group-hover"],
    },
  },
}
