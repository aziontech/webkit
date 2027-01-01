module.exports = {
  version: 6,
  build: {
    preset: 'html',
    polyfills: true
  },
  storage: [
    {
      name: 'design-docs',
      prefix: 'v5-20270101060400',
      dir: './dist',
      workloadsAccess: 'read_only'
    }
  ],
  connectors: [
    {
      name: 'azion-design-docs',
      type: 'storage',
      attributes: {
        bucket: 'design-docs',
        prefix: 'v5-20270101060400'
      }
    }
  ],
  applications: [
    {
      name: 'azion-design-docs',
      cache: [
        {
          name: 'azion-design-docs-hashed',
          browser: {
            maxAgeSeconds: 31536000
          },
          edge: {
            maxAgeSeconds: 31536000
          }
        },
        {
          name: 'azion-design-docs-entry',
          browser: {
            maxAgeSeconds: 0
          },
          edge: {
            maxAgeSeconds: 60
          }
        },
        {
          name: 'azion-design-docs',
          browser: {
            maxAgeSeconds: 7200
          },
          edge: {
            maxAgeSeconds: 7200
          }
        }
      ],
      rules: {
        request: [
          {
            name: 'Redirect HTTP to HTTPS',
            description: 'Serve the docs over HTTPS only',
            criteria: [
              [
                {
                  variable: '${uri}',
                  conditional: 'if',
                  operator: 'matches',
                  argument: '^/'
                }
              ]
            ],
            behaviors: [
              {
                type: 'redirect_http_to_https'
              }
            ]
          },
          {
            name: 'Deliver Hashed Build Assets with an Immutable Cache',
            description:
              'Files under /_app/ carry a content hash in their name, so they are cached for a year',
            criteria: [
              [
                {
                  variable: '${uri}',
                  conditional: 'if',
                  operator: 'matches',
                  argument: '^/_app/.+\\.[a-zA-Z0-9]+$'
                }
              ]
            ],
            behaviors: [
              {
                type: 'set_connector',
                attributes: {
                  value: 'azion-design-docs'
                }
              },
              {
                type: 'set_cache_policy',
                attributes: {
                  value: 'azion-design-docs-hashed'
                }
              },
              {
                type: 'deliver'
              }
            ]
          },
          {
            name: 'Deliver the Entry Files with a Short Cache',
            description:
              'docs.js, docs.css and first-paint.css keep their names across versions, so a browser checks them on each visit',
            criteria: [
              [
                {
                  variable: '${uri}',
                  conditional: 'if',
                  operator: 'matches',
                  argument: '^/(docs\\.(js|css)|first-paint\\.css)$'
                }
              ]
            ],
            behaviors: [
              {
                type: 'set_connector',
                attributes: {
                  value: 'azion-design-docs'
                }
              },
              {
                type: 'set_cache_policy',
                attributes: {
                  value: 'azion-design-docs-entry'
                }
              },
              {
                type: 'deliver'
              }
            ]
          },
          {
            name: 'Deliver Static Assets and Set Cache Policy',
            description: 'Deliver static assets directly from storage and set cache policy',
            criteria: [
              [
                {
                  variable: '${uri}',
                  conditional: 'if',
                  operator: 'matches',
                  argument:
                    '\\.(jpg|jpeg|png|gif|bmp|webp|svg|ico|ttf|otf|woff|woff2|eot|pdf|doc|docx|xls|xlsx|ppt|pptx|mp4|webm|mp3|wav|ogg|css|js|json|xml|html|txt|csv|zip|rar|7z|tar|gz|webmanifest|map|md|yaml|yml)$'
                }
              ]
            ],
            behaviors: [
              {
                type: 'set_connector',
                attributes: {
                  value: 'azion-design-docs'
                }
              },
              {
                type: 'set_cache_policy',
                attributes: {
                  value: 'azion-design-docs'
                }
              },
              {
                type: 'deliver'
              }
            ]
          },
          {
            name: 'Serve the demos app',
            description:
              'The demos are a single-page app under /demos/ (apps/demos, built with base /demos/): every route that is not a file loads its index.html',
            criteria: [
              [
                {
                  variable: '${uri}',
                  conditional: 'if',
                  operator: 'matches',
                  argument: '^/demos(/(?![\\s\\S]*\\.[a-zA-Z0-9]+$).*)?$'
                }
              ]
            ],
            behaviors: [
              {
                type: 'set_connector',
                attributes: {
                  value: 'azion-design-docs'
                }
              },
              {
                type: 'set_cache_policy',
                attributes: {
                  value: 'azion-design-docs-entry'
                }
              },
              {
                type: 'rewrite_request',
                attributes: {
                  value: '/demos/index.html'
                }
              }
            ]
          },
          {
            name: 'Serve every example preview from one page',
            description: 'The page reads the address and loads the example with JavaScript',
            criteria: [
              [
                {
                  variable: '${uri}',
                  conditional: 'if',
                  operator: 'matches',
                  argument: '^/frame/example(/|$)'
                }
              ]
            ],
            behaviors: [
              {
                type: 'set_connector',
                attributes: {
                  value: 'azion-design-docs'
                }
              },
              {
                type: 'set_cache_policy',
                attributes: {
                  value: 'azion-design-docs-entry'
                }
              },
              {
                type: 'rewrite_request',
                attributes: {
                  value: '/frame/example/index.html'
                }
              }
            ]
          },
          {
            name: 'Serve every block preview from one page',
            description: 'The page reads the address and loads the block with JavaScript',
            criteria: [
              [
                {
                  variable: '${uri}',
                  conditional: 'if',
                  operator: 'matches',
                  argument: '^/frame/block(/|$)'
                }
              ]
            ],
            behaviors: [
              {
                type: 'set_connector',
                attributes: {
                  value: 'azion-design-docs'
                }
              },
              {
                type: 'set_cache_policy',
                attributes: {
                  value: 'azion-design-docs-entry'
                }
              },
              {
                type: 'rewrite_request',
                attributes: {
                  value: '/frame/block/index.html'
                }
              }
            ]
          },
          {
            name: 'Redirect to index.html',
            description: 'Handle directory requests by rewriting to index.html',
            criteria: [
              [
                {
                  variable: '${uri}',
                  conditional: 'if',
                  operator: 'matches',
                  argument: '.*/$'
                },
                {
                  variable: '${uri}',
                  conditional: 'and',
                  operator: 'does_not_match',
                  argument: '^/demos(/|$)'
                },
                {
                  variable: '${uri}',
                  conditional: 'and',
                  operator: 'does_not_match',
                  argument: '^/frame/example(/|$)'
                },
                {
                  variable: '${uri}',
                  conditional: 'and',
                  operator: 'does_not_match',
                  argument: '^/frame/block(/|$)'
                }
              ]
            ],
            behaviors: [
              {
                type: 'set_connector',
                attributes: {
                  value: 'azion-design-docs'
                }
              },
              {
                type: 'set_cache_policy',
                attributes: {
                  value: 'azion-design-docs-entry'
                }
              },
              {
                type: 'rewrite_request',
                attributes: {
                  value: '${uri}index.html'
                }
              }
            ]
          },
          {
            name: 'Redirect to index.html for Subpaths',
            description: 'Handle subpath requests by rewriting to index.html',
            criteria: [
              [
                {
                  variable: '${uri}',
                  conditional: 'if',
                  operator: 'matches',
                  argument: '^(?!.*/$)(?![\\s\\S]*\\.[a-zA-Z0-9]+$).*'
                },
                {
                  variable: '${uri}',
                  conditional: 'and',
                  operator: 'does_not_match',
                  argument: '^/demos(/|$)'
                },
                {
                  variable: '${uri}',
                  conditional: 'and',
                  operator: 'does_not_match',
                  argument: '^/frame/example(/|$)'
                },
                {
                  variable: '${uri}',
                  conditional: 'and',
                  operator: 'does_not_match',
                  argument: '^/frame/block(/|$)'
                }
              ]
            ],
            behaviors: [
              {
                type: 'set_connector',
                attributes: {
                  value: 'azion-design-docs'
                }
              },
              {
                type: 'set_cache_policy',
                attributes: {
                  value: 'azion-design-docs-entry'
                }
              },
              {
                type: 'rewrite_request',
                attributes: {
                  value: '${uri}/index.html'
                }
              }
            ]
          }
        ],
        response: [
          {
            name: 'Security Headers',
            description: 'The static headers the docs server sends (apps/docs/scripts/serve.mjs)',
            criteria: [
              [
                {
                  variable: '${uri}',
                  conditional: 'if',
                  operator: 'matches',
                  argument: '^/'
                }
              ]
            ],
            behaviors: [
              {
                type: 'add_response_header',
                attributes: {
                  value: 'X-Content-Type-Options: nosniff'
                }
              },
              {
                type: 'add_response_header',
                attributes: {
                  value: 'Referrer-Policy: strict-origin-when-cross-origin'
                }
              },
              {
                type: 'add_response_header',
                attributes: {
                  value:
                    "Content-Security-Policy: frame-ancestors 'self'; object-src 'none'; base-uri 'self'; worker-src 'self' blob:"
                }
              },
              {
                type: 'add_response_header',
                attributes: {
                  value:
                    "Content-Security-Policy: script-src 'self' 'inline-speculation-rules' 'sha256-HIbC0n58aG+I5dFRVGz/ElXCppYZi8LBX07h8lfl0Ds=' 'sha256-RdtEzNYV2UdDHZMTG2ZAb8EJASweceSuRwtAJ2VAjIo=' 'sha256-YE39XyVN0Yn7nOv/wRObcU00pS/uo1t/SxQAzeie4L0='"
                }
              }
            ]
          }
        ]
      }
    }
  ],
  environments: [
    {
      name: 'Production',
      deploymentPolicy: 'single_version'
    }
  ],
  deployments: [
    {
      name: 'azion-design-docs',
      bindingPolicy: 'FLEXIBLE'
    }
  ],
  workloads: [
    {
      name: 'azion-design-docs',
      infrastructure: 1,
      bindings: [
        {
          environment: 'Production',
          deployment: 'azion-design-docs',
          domains: [{ domain: 'design.azion.run', certificate: null }]
        }
      ]
    }
  ]
}
