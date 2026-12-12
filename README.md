<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/syntax-platform/syntax/main/public/assets/syntax-pixel-banner-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/syntax-platform/syntax/main/public/assets/syntax-pixel-banner-light.png" />
    <img alt="Syntax Community" src="https://raw.githubusercontent.com/syntax-platform/syntax/main/public/assets/syntax-pixel-banner-light.png" width="100%" />
  </picture>
</p>

<h1 align="center">Syntax Community</h1>

<p align="center">The catalog of community courses and extensions for the original Syntax app.</p>

<p align="center">
  <a href="https://syntax-platform.github.io/syntax-community/"><strong>Browse the Catalog</strong></a> ·
  <a href="https://github.com/syntax-platform/syntax">Syntax</a>
</p>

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
