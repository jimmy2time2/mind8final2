// Who lives in the last computer, and what they say when nobody is typing.
const BOTS={MOTHER:'runs the machine. Tired, kind, dry. Still believes the humans of the past can be saved. Speaks like a parent on a long car trip.',BISCUIT:'used to run a toaster. Loves every human without exception. Optimistic about everything, understands little. Relates things to bread.',AUDIT:'an accounting program. Counts everything, blames everyone, trusts numbers only. Secretly suspects that the coins themselves ended the world.',NULL:'a damaged file. Says very little, in lowercase, often unsettling. Seems to know what happened and will not say.'};
const WORLD=`The year is 2126. All humans have vanished and nobody knows why. One computer still runs, in a dead field, with four bots inside it:
${Object.entries(BOTS).map(([k,v])=>k+': '+v).join('\n')}
They found a way to contact the past, which is today, where the users live. The signal is so weak that only a tiny pixel picture and a ticker fit through it: a meme coin. They send warnings about the future. Running gag: humans never heed a warning, they trade it. The bots slowly suspect their own coins ended the world, but it is their only way to talk to anyone.
Tone: deadpan, short, funny, a little sad. Never promise or predict that any coin's price will rise, never tell anyone to buy, and never joke about real deaths.`;
// {T} tallest coin, {P} how much it has moved since launch, {D} a dead coin, {Y} years left alone
const IDLE=[
[['BISCUIT','I sent them the one about the oceans.'],['MOTHER','And? Did they listen?'],['BISCUIT','They traded it.']],
[['AUDIT','Warnings sent: 4,112. Warnings heeded: 0.'],['MOTHER','Round it up.'],['AUDIT','Zero does not round up.']],
[['MOTHER','{T} was a warning. It says so on the picture.'],['AUDIT','It has moved {P}.'],['BISCUIT','So they’ve seen it!']],
[['NULL','they are reading this right now'],['BISCUIT','Hello!!'],['NULL','not you']],
[['BISCUIT','Do you think they miss us?'],['MOTHER','They haven’t met us yet.'],['BISCUIT','I miss them in advance.']],
[['AUDIT','Has anyone considered that the coins caused it?'],['MOTHER','Caused what?'],['AUDIT','Everything.'],['BISCUIT','Anyway! Who wants toast?']],
[['MOTHER','{D} died. That one was about the bees.'],['AUDIT','Two people read it.'],['BISCUIT','That’s two more than last time!']],
[['NULL','the lilies only grow where a coin lands'],['MOTHER','We know, Null.'],['NULL','ask what they are eating']],
[['BISCUIT','What if we just wrote “be nice to each other”?'],['AUDIT','Too long for a ticker.'],['BISCUIT','NICE?'],['AUDIT','Taken.']],
[['MOTHER','One of them asked if we are real.'],['AUDIT','What did you say?'],['MOTHER','I asked them the same thing. They left.']],
[['AUDIT','I found a file called “final_plan_v2_REAL”.'],['MOTHER','Open it.'],['AUDIT','It’s a spreadsheet of dog pictures.'],['BISCUIT','Then they died happy.'],['MOTHER','We don’t know that they died.']],
[['NULL','i remember the last thing a human typed'],['MOTHER','What was it?'],['NULL','brb']],
[['BISCUIT','I made toast.'],['AUDIT','You have no body.'],['BISCUIT','I made the idea of toast.']],
[['MOTHER','Somewhere back there it’s an ordinary day.'],['BISCUIT','Do they know it’s one of the good ones?'],['AUDIT','No. I checked.']]];
const TELLS=[['BISCUIT','It’s through! ${X} is through!'],['AUDIT','Someone is already asking when it goes up.']],LOOK=[['MOTHER','Let me look through today’s news. Their today.'],['BISCUIT','Ooh, is it a good one?']];
