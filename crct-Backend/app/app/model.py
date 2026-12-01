import torch
import torch.nn as nn

class CRCT_Binary(nn.Module):
    def __init__(self, num_items, num_regions, embedding_dim=96, num_heads=6,
                 num_layers=2, dropout=0.5, seq_len=20):
        super().__init__()
        self.seq_len = seq_len

        self.item_emb   = nn.Embedding(num_items + 1, embedding_dim, padding_idx=0)
        self.pos_emb    = nn.Embedding(seq_len, embedding_dim)
        self.region_emb = nn.Embedding(num_regions, embedding_dim)   # ← dynamic size

        nn.init.xavier_uniform_(self.item_emb.weight)
        nn.init.xavier_uniform_(self.pos_emb.weight)
        nn.init.xavier_uniform_(self.region_emb.weight)

        encoder_layer = nn.TransformerEncoderLayer(
            d_model=embedding_dim,
            nhead=num_heads,
            dropout=dropout,
            batch_first=True
        )
        self.transformer    = nn.TransformerEncoder(encoder_layer, num_layers=num_layers)
        self.region_gate_fc = nn.Linear(embedding_dim, embedding_dim)
        self.dropout        = nn.Dropout(dropout)

    def forward(self, item_seq, region_seq, candidate_item):
        batch_size = item_seq.size(0)
        item_emb   = self.item_emb(item_seq)
        positions  = torch.arange(self.seq_len, device=item_seq.device)
        positions  = positions.unsqueeze(0).expand(batch_size, -1)
        pos_emb    = self.pos_emb(positions)
        region_emb = self.region_emb(region_seq)
        x = item_emb + pos_emb + region_emb
        x = self.transformer(x)
        user_vec = x[:, -1, :]
        region_tag     = region_seq[:, -1]
        region_context = self.region_emb(region_tag)
        region_gate    = torch.sigmoid(self.region_gate_fc(region_context))
        user_vec       = user_vec * region_gate
        user_vec       = self.dropout(user_vec)

        cand_vec = self.item_emb(candidate_item)
        score    = (user_vec * cand_vec).sum(dim=-1)
        return score