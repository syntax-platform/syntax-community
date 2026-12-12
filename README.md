<p align="center">
  <a href="https://syntax-platform.github.io/syntax/">
    <picture>
      <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/syntax-platform/.github/main/assets/banners/b-mark-still-dark.svg" />
      <source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/syntax-platform/.github/main/assets/banners/b-mark-still-light.svg" />
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/syntax-platform/.github/main/assets/banners/b-mark-dark.svg" />
      <img alt="Sema, the Syntax semicolon" width="160" src="https://raw.githubusercontent.com/syntax-platform/.github/main/assets/banners/b-mark-light.svg" />
    </picture>
  </a>
</p>

<h1 align="center">Syntax Community</h1>

<p align="center">
  <a href="https://syntax-platform.github.io/syntax/"><img alt="Open Syntax" src="https://img.shields.io/badge/Open_Syntax-141414?style=for-the-badge" /></a>
  <a href="https://github.com/syntax-platform/syntax"><img alt="Source" src="https://img.shields.io/badge/Source-141414?style=for-the-badge&logo=github&logoColor=white" /></a>
</p>

<p align="center">The catalog of community courses and extensions for the original Syntax app.</p>

> [!NOTE]
> **Waiting for the new extension system.** The catalog lists packages for the original app's extension system. The new Syntax has no extension system yet; when it does, the community catalog will live here again. Syntax's own courses are `.syntax` files in [`courses/`](https://github.com/syntax-platform/syntax/tree/main/courses) of the Syntax repository. Issues go to [syntax-platform/syntax](https://github.com/syntax-platform/syntax).

## What Is Here

| Path | What it holds |
| :--- | :--- |
| [`catalog/catalog.json`](catalog/catalog.json) | The list of packages: today one authoring example course and one authoring example tool. |
| [`packages/`](packages) | Package files the catalog points to, such as the Analytic Geometry Lab. |
| [`site/`](site) | The browse page served by GitHub Pages. |
| [`scripts/`](scripts) | `validate-catalog.mjs`, which checks the catalog, and its test. |

## Check the Catalog

```sh
git clone https://github.com/syntax-platform/syntax-community.git
cd syntax-community
node scripts/validate-catalog.mjs
```

## License

This repository has no license file yet, so the default copyright applies. The owner will choose one licence for all Syntax repositories.
