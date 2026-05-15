import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { Counter } from "../target/types/counter";
import { assert } from "chai";

describe("counter", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.Counter as Program<Counter>;
  const user = provider.wallet.publicKey;

  const [counterPDA] = anchor.web3.PublicKey.findProgramAddressSync(
    [Buffer.from("counter"), user.toBuffer()],
    program.programId
  );
  
  it("Initialize counter", async () => {
    await program.methods
      .initialize()
      .accounts({
        counter: counterPDA,
        user: user,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .rpc();
    
    const account = await program.account.counterAccount.fetch(counterPDA);
    assert.equal(account.count.toString(), "0");
    console.log("Counter initialized, value:", account.count.toString());
  });

  it("Increment counter", async () => {
    await program.methods
      .increment()
      .accounts({
        counter: counterPDA,
        user: user,
        authority: user,
      })
      .rpc();

    const account = await program.account.counterAccount.fetch(counterPDA);
    assert.equal(account.count.toString(), "1");
    console.log("Incremented, value:", account.count.toString());
  });

  it("Decrement counter", async () => {
    await program.methods
      .decrement()
      .accounts({
        counter: counterPDA,
        user: user,
        authority: user,
      })
      .rpc();

    const account = await program.account.counterAccount.fetch(counterPDA);
    assert.equal(account.count.toString(), "0");
    console.log("Decremented, value:", account.count.toString());
  });

  it("Fails when decrement below zero", async () => {
    try {
      await program.methods
        .decrement()
        .accounts({
          counter: counterPDA,
          user: user,
          authority: user,
        })
        .rpc();
      assert.fail("Harusnya error!");
    } catch (err) {
      assert.include(err.message, "BelowZero");
      console.log("Error caught:", err.message);
    }
  });

  it("Reset counter", async () => {
    await program.methods.increment().accounts({
      counter: counterPDA, user, authority: user
    }).rpc();

    await program.methods.reset().accounts({
      counter:counterPDA, user, authority: user
    }).rpc();

    const account = await program.account.counterAccount.fetch(counterPDA);
    assert.equal(account.count.toString(), "0");
    console.log("Reset, value:", account.count.toString());
  });
});

