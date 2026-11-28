using Application.Collections.Exceptions;
using Application.Common.Interfaces.Repositories;
using Domain.Collections;
using Domain.Sets;
using LanguageExt;
using MediatR;

namespace Application.Collections.Commands;

public record AddSetToCollectionCommand : IRequest<Either<CollectionException, Collection>>
{
    public required CollectionId CollectionId { get; init; }
    public required SetId SetId { get; init; }
}

public class AddSetToCollectionCommandHandler(
    ICollectionRepository collectionRepository,
    ISetRepository setRepository)
    : IRequestHandler<AddSetToCollectionCommand, Either<CollectionException, Collection>>
{
    public async Task<Either<CollectionException, Collection>> Handle(
        AddSetToCollectionCommand request,
        CancellationToken cancellationToken)
    {
        var collectionOption = await collectionRepository.GetById(request.CollectionId, cancellationToken);

        return await collectionOption.MatchAsync(
            collection => CheckSetAndAdd(collection, request.SetId, cancellationToken),
            () => new CollectionNotFoundException(request.CollectionId));
    }

    private async Task<Either<CollectionException, Collection>> CheckSetAndAdd(
        Collection collection,
        SetId setId,
        CancellationToken cancellationToken)
    {
        if (collection.HasSet(setId))
        {
            return new SetAlreadyInCollectionException(collection.Id, setId);
        }

        var setOption = await setRepository.GetById(setId, cancellationToken);

        return await setOption.MatchAsync(
            _ => AddSetAndSave(collection, setId, cancellationToken),
            () => new CollectionSetNotFoundException(collection.Id, setId));
    }

    private async Task<Either<CollectionException, Collection>> AddSetAndSave(
        Collection collection,
        SetId setId,
        CancellationToken cancellationToken)
    {
        try
        {
            collection.AddSet(setId);
            return await collectionRepository.Update(collection, cancellationToken);
        }
        catch (Exception ex)
        {
            return new CollectionUnhandledException(collection.Id, ex);
        }
    }
}
