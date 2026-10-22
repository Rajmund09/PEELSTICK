# Frozen 500-Image Evaluation Dataset

This dataset constitutes the non-negotiable quality gate for Peel cut-out segmentation models.

## Composition Breakdown (docs/08-ml-categorization-spec.md)

1. **People (120 images):**
   - 30 complex hair (curls, flyaways, backlit)
   - 20 dark-skinned subjects under poor lighting (Fitzpatrick types V and VI)
   - 20 with glasses / sunglasses
   - 20 partially occluded by objects/foreground
   - 30 standard portraits (headshots, full-body)
2. **Animals (100 images):**
   - 35 dogs (short-hair and long-hair)
   - 35 cats (whiskers, fur boundaries)
   - 15 birds (feathers)
   - 15 farm/wild animals
3. **Objects (120 images):**
   - 30 transparent/reflective (glassware, water bottles)
   - 30 food & beverage items
   - 30 thin-structured items (bicycles, plants, chairs)
   - 30 packaging / consumer goods
4. **Text & Screenshots (80 images):**
   - 40 memes / digital text
   - 20 signage / street text
   - 20 handwritten notes
5. **Low-Light & Motion-Blurred (80 images):**
   - Low ISO noise, indoor night lighting, action shots

## Versioning & Git LFS
Ground-truth PNG alpha masks are tracked with Git LFS. Once established, this dataset is **frozen** — never modify individual masks without a formal version bump and full historical re-benchmarking.
