program bountypay.aleo {
    mapping paid_claims: field => u8;
    mapping receipt_commitments: field => u8;
    mapping disclosed_proofs: field => u8;

    record Receipt {
        owner: address,
        amount: u64,
        claim_nullifier: field,
        ai_report_hash: field,
        salt: field,
    }

    fn payout_bounty(
        public admin: address,
        public recipient: address,
        public amount: u64,
        public claim_nullifier: field,
        public ai_report_hash: field,
        public salt: field,
        public receipt_commitment: field,
    ) -> (Receipt, Final) {
        assert_eq(self.caller, admin);
        assert_eq(amount > 0u64, true);

        let receipt: Receipt = Receipt {
            owner: recipient,
            amount,
            claim_nullifier,
            ai_report_hash,
            salt,
        };

        return (receipt, final {
            let paid: u8 = Mapping::get_or_use(paid_claims, claim_nullifier, 0u8);
            assert_eq(paid, 0u8);
            Mapping::set(paid_claims, claim_nullifier, 1u8);
            Mapping::set(receipt_commitments, receipt_commitment, 1u8);
        });
    }

    fn prove_paid(
        receipt: Receipt,
        public proof_id: field,
    ) -> (Receipt, Final) {
        assert_eq(receipt.owner, self.caller);
        assert_eq(receipt.amount > 0u64, true);

        let refreshed: Receipt = Receipt {
            owner: receipt.owner,
            amount: receipt.amount,
            claim_nullifier: receipt.claim_nullifier,
            ai_report_hash: receipt.ai_report_hash,
            salt: receipt.salt,
        };

        return (refreshed, final {
            Mapping::set(disclosed_proofs, proof_id, 1u8);
        });
    }

    @noupgrade
    constructor() {}
}
