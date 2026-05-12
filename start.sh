#!/bin/bash
# Inicia todos os serviços do Correio do Amor

export PATH="$HOME/.npm-global/bin:$PATH"

echo "Iniciando serviços..."
pm2 start all 2>/dev/null || pm2 resurrect
pm2 list
