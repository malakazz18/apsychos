# Asset provenance
| Runtime asset | Source | License or status |
| --- | --- | --- |
| Apsychos Pencil typeface | Existing bundled src/assets/fonts/apsychos-pencil.otf | Embedded metadata names the typeface but provides no license or creator. Original terms still need confirmation. |
| Window rain, dust and grain | CSS created for this application | MIT under the root LICENSE. |
| Personal photos or videos | Added locally by the user | Remain the user’s own media. |

The code license covers application code. Confirm provenance of the inherited third-party assets before publishing a downloadable asset bundle.


## Audio
All cues are original Web Audio synthesis in `nocturne/src/systems/sound.ts`. No recordings or external samples are used.

| Sound | Source | License |
| --- | --- | --- |
| Hover | Short, low-gain rising sine tone | MIT |
| Click | Short falling sine tone | MIT |
| Open panel | Rising interval | MIT |
| Back | Falling interval | MIT |
| Confirm | Soft rising fifth | MIT |
| Error | Low, gently descending tone | MIT |
| Music slot | Existing synthesized room loop with filtered noise, breathing modulation and a soft creak | MIT |

To replace the room loop, pass a decoded, licensed song to `setMusic(buffer)`. During playback the old and new sources crossfade over 1.2 seconds. Pass `null` to restore the room loop. Record the song's source and license here when adding it.
